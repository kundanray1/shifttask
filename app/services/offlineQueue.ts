import type { AppDispatch } from "@/store"
import { confirmBooking, failBooking } from "@/store/bookingsSlice"
import type { PendingBooking, SlotKey } from "@/types"

export interface SlotChecker {
  isSlotStillAvailable(booking: PendingBooking): Promise<boolean>
}

/**
 * Process pending bookings in order: confirm when slot is available, fail otherwise.
 * Returns the count of processed bookings so callers can react.
 */
export async function syncPendingBookings(
  pending: PendingBooking[],
  dispatch: AppDispatch,
  checker: SlotChecker,
): Promise<{ confirmed: number; failed: number }> {
  let confirmed = 0
  let failed = 0

  for (const booking of pending) {
    try {
      const available = await checker.isSlotStillAvailable(booking)
      if (available) {
        dispatch(confirmBooking(booking.slotKey as SlotKey))
        confirmed++
      } else {
        dispatch(
          failBooking({ key: booking.slotKey as SlotKey, error: "Slot no longer available" }),
        )
        failed++
      }
    } catch {
      dispatch(failBooking({ key: booking.slotKey as SlotKey, error: "Sync failed" }))
      failed++
    }
  }

  return { confirmed, failed }
}
