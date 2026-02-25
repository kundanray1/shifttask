import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"

import { queryKeys } from "@/constants/queryKeys"
import { ShiftCareService } from "@/services/api/ShiftCare"
import type { DoctorId, Slot } from "@/types"
import { generateSlotsForDate, groupScheduleByDay, type ScheduleDay } from "@/utils/slotUtils"

export function useDoctorSchedule(doctorId: DoctorId) {
  return useQuery({
    queryKey: queryKeys.doctorSchedule(doctorId),
    queryFn: () => ShiftCareService.getDoctorSchedule(doctorId),
    enabled: !!doctorId,
  })
}

export function useDoctorSlots(doctorId: DoctorId) {
  const { data, isLoading, isError, isFetched, refetch } = useDoctorSchedule(doctorId)

  const rawEntries = data?.entries
  const timezone = data?.timezone ?? "UTC"
  const hasData = !!rawEntries

  const scheduleDays: ScheduleDay[] = useMemo(
    () => (rawEntries ? groupScheduleByDay(rawEntries) : []),
    [rawEntries],
  )

  const availableDaysOfWeek = useMemo(
    () => new Set(scheduleDays.map((d) => d.dayOfWeek)),
    [scheduleDays],
  )

  const getSlotsForDate = useMemo(() => {
    const scheduleMap = new Map<number, ScheduleDay>()
    for (const sd of scheduleDays) scheduleMap.set(sd.dayOfWeek, sd)

    return (date: string): Slot[] => {
      const d = new Date(date + "T12:00:00")
      const dow = d.getDay()
      const day = scheduleMap.get(dow)
      if (!day) return []
      return generateSlotsForDate(doctorId, date, day.windows, timezone)
    }
  }, [scheduleDays, doctorId, timezone])

  return {
    scheduleDays,
    availableDaysOfWeek,
    getSlotsForDate,
    timezone,
    isLoading,
    isError,
    isFetched,
    hasData,
    refetch,
  }
}
