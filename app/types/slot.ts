import type { DoctorId } from "./doctor"

/** ISO date string (YYYY-MM-DD). */
export type ISODateString = string

/** Local time string (HH:mm). */
export type TimeString = string

/**
 * Stable key for a slot: doctorId | date | start.
 * Used for deduplication and booking identity.
 */
export type SlotKey = `${DoctorId}|${ISODateString}|${TimeString}`

export interface Slot {
  doctorId: DoctorId
  date: ISODateString
  start: TimeString
  end: TimeString
}

/** Build a SlotKey from parts. */
export function slotKey(doctorId: DoctorId, date: ISODateString, start: TimeString): SlotKey {
  return `${doctorId}|${date}|${start}` as SlotKey
}
