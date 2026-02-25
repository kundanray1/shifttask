import { useCallback, useEffect, useRef } from "react"
import { useQueryClient } from "@tanstack/react-query"

import { ShiftCareService } from "@/services/api/ShiftCare"
import { syncPendingBookings, type SlotChecker } from "@/services/offlineQueue"
import { useAppDispatch, useAppSelector } from "@/store"
import { selectPendingBookings } from "@/store/bookingsSlice"
import { selectIsConnected } from "@/store/networkSlice"
import type { PendingBooking } from "@/types"
import { generateSlotsForDate, groupScheduleByDay } from "@/utils/slotUtils"

import { useNetworkListener } from "./useNetworkStatus"

function devLog(msg: string) {
  if (__DEV__) console.log(`[OfflineSync] ${msg}`)
}

const checker: SlotChecker = {
  async isSlotStillAvailable(booking: PendingBooking): Promise<boolean> {
    const result = await ShiftCareService.getDoctorSchedule(booking.doctorId)
    const scheduleDays = groupScheduleByDay(result.entries)

    const d = new Date(booking.date + "T12:00:00")
    const dow = d.getDay()
    const day = scheduleDays.find((sd) => sd.dayOfWeek === dow)
    if (!day) return false

    const slots = generateSlotsForDate(booking.doctorId, booking.date, day.windows, result.timezone)
    return slots.some((s) => s.start === booking.start && s.date === booking.date)
  },
}

/**
 * Watches connectivity and syncs pending bookings when online.
 * Calls useNetworkListener once to initialize the NetInfo → Redux pipeline.
 * Uses a ref-based mutex to prevent parallel sync runs.
 */
export function useOfflineSync() {
  useNetworkListener()

  const isConnected = useAppSelector(selectIsConnected)
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  const pendingBookings = useAppSelector(selectPendingBookings)
  const isSyncing = useRef(false)
  const wasOffline = useRef(false)

  const runSync = useCallback(async () => {
    if (isSyncing.current || pendingBookings.length === 0) return
    isSyncing.current = true
    devLog(`syncing ${pendingBookings.length} pending booking(s)…`)
    try {
      const result = await syncPendingBookings(pendingBookings, dispatch, checker)
      devLog(`sync done — confirmed: ${result.confirmed}, failed: ${result.failed}`)
      queryClient.invalidateQueries()
    } finally {
      isSyncing.current = false
    }
  }, [dispatch, pendingBookings, queryClient])

  useEffect(() => {
    if (isConnected) {
      if (wasOffline.current) {
        devLog("reconnected — triggering sync + query invalidation")
        queryClient.invalidateQueries()
      }
      wasOffline.current = false

      if (pendingBookings.length > 0) {
        runSync()
      }
    } else {
      if (!wasOffline.current) {
        devLog("went offline")
      }
      wasOffline.current = true
    }
  }, [isConnected, pendingBookings.length, runSync, queryClient])

  return { isConnected, hasPending: pendingBookings.length > 0 }
}
