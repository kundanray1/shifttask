import type { DoctorId } from "./doctor"
import type { SlotKey } from "./slot"
import type { ISODateString, TimeString } from "./slot"

export const BOOKING_STATUSES = ["confirmed", "pending", "canceled", "failed"] as const
export type BookingStatus = (typeof BOOKING_STATUSES)[number]

interface BookingBase {
  id: string
  slotKey: SlotKey
  doctorId: DoctorId
  date: ISODateString
  start: TimeString
  createdAt: string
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

export type Booking = ConfirmedBooking | PendingBooking | CanceledBooking | FailedBooking

export type Confirmed = Extract<Booking, { status: "confirmed" }>
export type Pending = Extract<Booking, { status: "pending" }>
export type Canceled = Extract<Booking, { status: "canceled" }>
export type Failed = Extract<Booking, { status: "failed" }>

export type ActiveBooking = ConfirmedBooking | PendingBooking
