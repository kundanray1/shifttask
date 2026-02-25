import type { DoctorId } from "./doctor"
import type { SlotKey } from "./slot"
import type { ISODateString, TimeString } from "./slot"

/** All booking status discriminants. */
export const BOOKING_STATUSES = ["confirmed", "pending", "canceled", "failed"] as const
export type BookingStatus = (typeof BOOKING_STATUSES)[number]

/** Base fields shared by all booking variants. */
interface BookingBase {
  id: string
  slotKey: SlotKey
  doctorId: DoctorId
  date: ISODateString
  start: TimeString
}

export interface ConfirmedBooking extends BookingBase {
  status: "confirmed"
}

export interface PendingBooking extends BookingBase {
  status: "pending"
}

export interface CanceledBooking extends BookingBase {
  status: "canceled"
}

export interface FailedBooking extends BookingBase {
  status: "failed"
  error?: string
}

/** Discriminated union of all booking states. */
export type Booking = ConfirmedBooking | PendingBooking | CanceledBooking | FailedBooking

/** Extract booking variant by status. */
export type Confirmed = Extract<Booking, { status: "confirmed" }>
export type Pending = Extract<Booking, { status: "pending" }>
export type Canceled = Extract<Booking, { status: "canceled" }>
export type Failed = Extract<Booking, { status: "failed" }>

/** Bookings that are still "active" (user sees them as booked). */
export type ActiveBooking = ConfirmedBooking | PendingBooking
