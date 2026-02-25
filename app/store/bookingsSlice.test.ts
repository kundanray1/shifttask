import type { Booking, SlotKey } from "@/types"

import bookingsReducer, {
  addBooking,
  cancelBooking,
  confirmBooking,
  failBooking,
  selectActiveBookings,
  selectBookedSlotKeys,
  selectIsSlotBooked,
  selectPendingBookings,
  type BookingsState,
} from "./bookingsSlice"

const makeBooking = (overrides: Partial<Booking> = {}): Booking => ({
  id: "Dr. Test|2025-01-06|09:00",
  slotKey: "Dr. Test|2025-01-06|09:00" as SlotKey,
  doctorId: "Dr. Test",
  date: "2025-01-06",
  start: "09:00",
  status: "confirmed",
  createdAt: new Date().toISOString(),
  ...overrides,
})

const initialState: BookingsState = { bySlotKey: {} }

describe("bookingsSlice", () => {
  describe("addBooking", () => {
    it("stores an offline booking as pending", () => {
      const booking = makeBooking({ status: "pending" })
      const state = bookingsReducer(initialState, addBooking(booking))
      expect(state.bySlotKey[booking.slotKey].status).toBe("pending")
    })

    it("prevents double-booking for confirmed slot", () => {
      const booking = makeBooking({ status: "confirmed" })
      const stateWithBooking: BookingsState = {
        bySlotKey: { [booking.slotKey]: booking },
      }
      const duplicate = makeBooking({ id: "different-id", status: "confirmed" })
      const state = bookingsReducer(stateWithBooking, addBooking(duplicate))
      expect(state.bySlotKey[booking.slotKey].id).toBe(booking.id)
    })

    it("prevents double-booking for pending slot", () => {
      const booking = makeBooking({ status: "pending" })
      const stateWithBooking: BookingsState = {
        bySlotKey: { [booking.slotKey]: booking },
      }
      const duplicate = makeBooking({ status: "confirmed" })
      const state = bookingsReducer(stateWithBooking, addBooking(duplicate))
      expect(state.bySlotKey[booking.slotKey].status).toBe("pending")
    })

    it("allows re-booking a canceled slot", () => {
      const canceled = makeBooking({ status: "canceled" })
      const stateWithCanceled: BookingsState = {
        bySlotKey: { [canceled.slotKey]: canceled },
      }
      const newBooking = makeBooking({ status: "confirmed" })
      const state = bookingsReducer(stateWithCanceled, addBooking(newBooking))
      expect(state.bySlotKey[newBooking.slotKey].status).toBe("confirmed")
    })

    it("allows re-booking a failed slot", () => {
      const failed = makeBooking({ status: "failed" })
      const stateWithFailed: BookingsState = {
        bySlotKey: { [failed.slotKey]: failed },
      }
      const newBooking = makeBooking({ status: "confirmed" })
      const state = bookingsReducer(stateWithFailed, addBooking(newBooking))
      expect(state.bySlotKey[newBooking.slotKey].status).toBe("confirmed")
    })
  })

  describe("confirmBooking", () => {
    it("promotes pending to confirmed", () => {
      const booking = makeBooking({ status: "pending" })
      const stateWithPending: BookingsState = {
        bySlotKey: { [booking.slotKey]: booking },
      }
      const state = bookingsReducer(stateWithPending, confirmBooking(booking.slotKey))
      expect(state.bySlotKey[booking.slotKey].status).toBe("confirmed")
    })

    it("does nothing for already confirmed booking", () => {
      const booking = makeBooking({ status: "confirmed" })
      const stateWithConfirmed: BookingsState = {
        bySlotKey: { [booking.slotKey]: booking },
      }
      const state = bookingsReducer(stateWithConfirmed, confirmBooking(booking.slotKey))
      expect(state.bySlotKey[booking.slotKey].status).toBe("confirmed")
    })

    it("does nothing for non-existent booking", () => {
      const state = bookingsReducer(
        initialState,
        confirmBooking("nonexistent|2025-01-06|09:00" as SlotKey),
      )
      expect(state).toEqual(initialState)
    })
  })

  describe("failBooking", () => {
    it("marks pending as failed with error", () => {
      const booking = makeBooking({ status: "pending" })
      const stateWithPending: BookingsState = {
        bySlotKey: { [booking.slotKey]: booking },
      }
      const state = bookingsReducer(
        stateWithPending,
        failBooking({ key: booking.slotKey, error: "Slot no longer available" }),
      )
      const updated = state.bySlotKey[booking.slotKey]
      expect(updated.status).toBe("failed")
      expect((updated as any).error).toBe("Slot no longer available")
    })

    it("does nothing for confirmed booking", () => {
      const booking = makeBooking({ status: "confirmed" })
      const stateWithConfirmed: BookingsState = {
        bySlotKey: { [booking.slotKey]: booking },
      }
      const state = bookingsReducer(
        stateWithConfirmed,
        failBooking({ key: booking.slotKey, error: "test" }),
      )
      expect(state.bySlotKey[booking.slotKey].status).toBe("confirmed")
    })
  })

  describe("cancelBooking", () => {
    it("does nothing for non-existent booking", () => {
      const state = bookingsReducer(
        initialState,
        cancelBooking("nonexistent|2025-01-06|09:00" as SlotKey),
      )
      expect(state).toEqual(initialState)
    })

    it("does nothing for already canceled booking", () => {
      const booking = makeBooking({ status: "canceled" })
      const stateWithBooking: BookingsState = {
        bySlotKey: { [booking.slotKey]: booking },
      }
      const state = bookingsReducer(stateWithBooking, cancelBooking(booking.slotKey))
      expect(state.bySlotKey[booking.slotKey].status).toBe("canceled")
    })
  })

  describe("selectors", () => {
    const confirmed = makeBooking({ status: "confirmed" })
    const pending = makeBooking({
      slotKey: "Dr. Test|2025-01-07|10:00" as SlotKey,
      doctorId: "Dr. Test",
      date: "2025-01-07",
      start: "10:00",
      status: "pending",
    })
    const canceled = makeBooking({
      slotKey: "Dr. Test|2025-01-08|11:00" as SlotKey,
      date: "2025-01-08",
      start: "11:00",
      status: "canceled",
    })
    const failed = makeBooking({
      slotKey: "Dr. Test|2025-01-09|12:00" as SlotKey,
      date: "2025-01-09",
      start: "12:00",
      status: "failed",
    })
    const rootState = {
      bookings: {
        bySlotKey: {
          [confirmed.slotKey]: confirmed,
          [pending.slotKey]: pending,
          [canceled.slotKey]: canceled,
          [failed.slotKey]: failed,
        },
      },
    }

    it("selectActiveBookings excludes canceled and failed", () => {
      const active = selectActiveBookings(rootState)
      expect(active).toHaveLength(2)
      expect(active.every((b) => ["confirmed", "pending"].includes(b.status))).toBe(true)
    })

    it("selectPendingBookings returns only pending", () => {
      const pendingList = selectPendingBookings(rootState)
      expect(pendingList).toHaveLength(1)
      expect(pendingList[0].status).toBe("pending")
      expect(pendingList[0].slotKey).toBe(pending.slotKey)
    })

    it("selectBookedSlotKeys excludes canceled and failed", () => {
      const keys = selectBookedSlotKeys(rootState)
      expect(keys.has(confirmed.slotKey)).toBe(true)
      expect(keys.has(pending.slotKey)).toBe(true)
      expect(keys.has(canceled.slotKey)).toBe(false)
      expect(keys.has(failed.slotKey)).toBe(false)
    })

    it("selectIsSlotBooked returns false for canceled slot", () => {
      expect(selectIsSlotBooked("Dr. Test", "2025-01-08", "11:00")(rootState)).toBe(false)
    })

    it("selectIsSlotBooked returns false for unbooked slot", () => {
      expect(selectIsSlotBooked("Dr. Test", "2025-01-06", "14:00")(rootState)).toBe(false)
    })

    it("selectIsSlotBooked returns true for pending slot", () => {
      expect(selectIsSlotBooked("Dr. Test", "2025-01-07", "10:00")(rootState)).toBe(true)
    })
  })
})
