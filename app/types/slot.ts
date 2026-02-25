import type { DoctorId } from "./doctor"

export type ISODateString = string
export type TimeString = string

export type SlotKey = `${DoctorId}|${ISODateString}|${TimeString}`

export interface Slot {
  doctorId: DoctorId
  date: ISODateString
  start: TimeString
  end: TimeString
}

export function slotKey(doctorId: DoctorId, date: ISODateString, start: TimeString): SlotKey {
  return `${doctorId}|${date}|${start}` as SlotKey
}
