import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

import type { Booking, BookingStatus, SlotKey } from "@/types"
import { slotKey } from "@/types"

export interface BookingsState {
  bySlotKey: Record<string, Booking>
}

const initialState: BookingsState = {
  bySlotKey: {},
}

const bookingsSlice = createSlice({
  name: "bookings",
  initialState,
  reducers: {
    addBooking(state, action: PayloadAction<Booking>) {
      const booking = action.payload
      const existing = state.bySlotKey[booking.slotKey]
      if (existing && (existing.status === "confirmed" || existing.status === "pending")) {
        return
      }
      state.bySlotKey[booking.slotKey] = booking
    },
    cancelBooking(state, action: PayloadAction<SlotKey>) {
      const existing = state.bySlotKey[action.payload]
      if (existing && (existing.status === "confirmed" || existing.status === "pending")) {
        state.bySlotKey[action.payload] = {
          ...existing,
          status: "canceled" as BookingStatus,
        } as Booking
      }
    },
    clearBookings() {
      return initialState
    },
  },
})

export const { addBooking, cancelBooking, clearBookings } = bookingsSlice.actions

export const selectAllBookings = (state: { bookings: BookingsState }) =>
  Object.values(state.bookings.bySlotKey)

export const selectActiveBookings = (state: { bookings: BookingsState }) =>
  Object.values(state.bookings.bySlotKey).filter(
    (b) => b.status === "confirmed" || b.status === "pending",
  )

export const selectBookedSlotKeys = (state: { bookings: BookingsState }): Set<string> => {
  const keys = new Set<string>()
  for (const [key, b] of Object.entries(state.bookings.bySlotKey)) {
    if (b.status === "confirmed" || b.status === "pending") {
      keys.add(key)
    }
  }
  return keys
}

export const selectIsSlotBooked =
  (doctorId: string, date: string, start: string) =>
  (state: { bookings: BookingsState }): boolean => {
    const key = slotKey(doctorId, date, start)
    const booking = state.bookings.bySlotKey[key]
    return !!booking && (booking.status === "confirmed" || booking.status === "pending")
  }

export default bookingsSlice.reducer
