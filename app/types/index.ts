/** Core domain types (Doctor, Schedule, Slot, Booking) + client-side pagination. No demo/episode types. */

export type { Doctor, DoctorId } from "./doctor"
export type { ScheduleWindow } from "./schedule"
export type { Slot, SlotKey, ISODateString, TimeString } from "./slot"
export { slotKey } from "./slot"
export { BOOKING_STATUSES } from "./booking"
export type {
  Booking,
  BookingStatus,
  ConfirmedBooking,
  PendingBooking,
  CanceledBooking,
  FailedBooking,
  ActiveBooking,
  Confirmed,
  Pending,
  Canceled,
  Failed,
} from "./booking"
export type { PaginationMeta, PaginatedResult } from "./pagination"
export { paginateArray } from "./pagination"
