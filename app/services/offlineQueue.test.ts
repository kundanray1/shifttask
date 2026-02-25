import { configureStore } from "@reduxjs/toolkit"

import bookingsReducer, { selectPendingBookings, type BookingsState } from "@/store/bookingsSlice"
import selectionReducer from "@/store/selectionSlice"
import type { PendingBooking, SlotKey } from "@/types"

import { syncPendingBookings, type SlotChecker } from "./offlineQueue"

function createStore(preloadedBookings: Record<string, any> = {}) {
  return configureStore({
    reducer: { selection: selectionReducer, bookings: bookingsReducer },
    preloadedState: {
      bookings: { bySlotKey: preloadedBookings } as BookingsState,
    },
  })
}

function makePendingBooking(overrides: Partial<PendingBooking> = {}): PendingBooking {
  return {
    id: "Dr. Test|2025-01-06|09:00",
    slotKey: "Dr. Test|2025-01-06|09:00" as SlotKey,
    doctorId: "Dr. Test",
    date: "2025-01-06",
    start: "09:00",
    status: "pending",
    createdAt: new Date().toISOString(),
    ...overrides,
  }
}

describe("offlineQueue", () => {
  describe("syncPendingBookings", () => {
    it("confirms pending bookings when slot is available", async () => {
      const booking = makePendingBooking()
      const store = createStore({ [booking.slotKey]: booking })

      const checker: SlotChecker = {
        isSlotStillAvailable: jest.fn().mockResolvedValue(true),
      }

      const pending = selectPendingBookings(store.getState())
      const result = await syncPendingBookings(pending, store.dispatch, checker)

      expect(result.confirmed).toBe(1)
      expect(result.failed).toBe(0)
      expect(store.getState().bookings.bySlotKey[booking.slotKey].status).toBe("confirmed")
      expect(checker.isSlotStillAvailable).toHaveBeenCalledWith(booking)
    })

    it("fails pending bookings when slot is no longer available (conflict)", async () => {
      const booking = makePendingBooking()
      const store = createStore({ [booking.slotKey]: booking })

      const checker: SlotChecker = {
        isSlotStillAvailable: jest.fn().mockResolvedValue(false),
      }

      const pending = selectPendingBookings(store.getState())
      const result = await syncPendingBookings(pending, store.dispatch, checker)

      expect(result.confirmed).toBe(0)
      expect(result.failed).toBe(1)
      const updated = store.getState().bookings.bySlotKey[booking.slotKey]
      expect(updated.status).toBe("failed")
      expect((updated as any).error).toBe("Slot no longer available")
    })

    it("fails pending bookings when checker throws (network error)", async () => {
      const booking = makePendingBooking()
      const store = createStore({ [booking.slotKey]: booking })

      const checker: SlotChecker = {
        isSlotStillAvailable: jest.fn().mockRejectedValue(new Error("Network error")),
      }

      const pending = selectPendingBookings(store.getState())
      const result = await syncPendingBookings(pending, store.dispatch, checker)

      expect(result.confirmed).toBe(0)
      expect(result.failed).toBe(1)
      const updated = store.getState().bookings.bySlotKey[booking.slotKey]
      expect(updated.status).toBe("failed")
      expect((updated as any).error).toBe("Sync failed")
    })

    it("processes multiple pending bookings independently", async () => {
      const booking1 = makePendingBooking()
      const booking2 = makePendingBooking({
        id: "Dr. Test|2025-01-07|10:00",
        slotKey: "Dr. Test|2025-01-07|10:00" as SlotKey,
        date: "2025-01-07",
        start: "10:00",
      })
      const store = createStore({
        [booking1.slotKey]: booking1,
        [booking2.slotKey]: booking2,
      })

      const checker: SlotChecker = {
        isSlotStillAvailable: jest.fn().mockResolvedValueOnce(true).mockResolvedValueOnce(false),
      }

      const pending = selectPendingBookings(store.getState())
      const result = await syncPendingBookings(pending, store.dispatch, checker)

      expect(result.confirmed).toBe(1)
      expect(result.failed).toBe(1)
      expect(store.getState().bookings.bySlotKey[booking1.slotKey].status).toBe("confirmed")
      expect(store.getState().bookings.bySlotKey[booking2.slotKey].status).toBe("failed")
    })

    it("returns zero counts when no pending bookings exist", async () => {
      const checker: SlotChecker = {
        isSlotStillAvailable: jest.fn(),
      }

      const result = await syncPendingBookings([], jest.fn() as any, checker)

      expect(result.confirmed).toBe(0)
      expect(result.failed).toBe(0)
      expect(checker.isSlotStillAvailable).not.toHaveBeenCalled()
    })

    it("transitions pending to confirmed on reconnect sync", async () => {
      const booking = makePendingBooking()
      const store = createStore({ [booking.slotKey]: booking })

      expect(store.getState().bookings.bySlotKey[booking.slotKey].status).toBe("pending")

      const checker: SlotChecker = {
        isSlotStillAvailable: jest.fn().mockResolvedValue(true),
      }

      const pending = selectPendingBookings(store.getState())
      await syncPendingBookings(pending, store.dispatch, checker)

      expect(store.getState().bookings.bySlotKey[booking.slotKey].status).toBe("confirmed")
    })

    it("transitions pending to failed when slot is taken on reconnect", async () => {
      const booking = makePendingBooking()
      const store = createStore({ [booking.slotKey]: booking })

      expect(store.getState().bookings.bySlotKey[booking.slotKey].status).toBe("pending")

      const checker: SlotChecker = {
        isSlotStillAvailable: jest.fn().mockResolvedValue(false),
      }

      const pending = selectPendingBookings(store.getState())
      await syncPendingBookings(pending, store.dispatch, checker)

      expect(store.getState().bookings.bySlotKey[booking.slotKey].status).toBe("failed")
    })
  })
})
