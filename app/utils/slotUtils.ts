import type { DoctorId, ISODateString, Slot, TimeString } from "@/types"

import { toUtc } from "./timezone"

const SLOT_DURATION_MIN = 30

const DAY_NAME_TO_INDEX: Record<string, number> = {
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
  sunday: 0,
}

export interface RawScheduleEntry {
  day_of_week: string
  available_at: string
  available_until: string
}

export interface ScheduleDay {
  dayOfWeek: number
  windows: { start: number; end: number }[]
}

/**
 * Parse "9:00AM" / " 5:30PM" into minutes since midnight.
 * Returns NaN for unparseable strings.
 */
export function parseTimeToMinutes(raw: string): number {
  const cleaned = raw.trim().toUpperCase()
  const match = cleaned.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/)
  if (!match) return NaN
  let hours = parseInt(match[1], 10)
  const minutes = parseInt(match[2], 10)
  const meridiem = match[3]
  if (hours < 1 || hours > 12 || minutes > 59) return NaN
  if (hours === 12) hours = meridiem === "AM" ? 0 : 12
  else if (meridiem === "PM") hours += 12
  return hours * 60 + minutes
}

export function minutesToTime(minutes: number): TimeString {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`
}

export function normalizeDayName(day: string): number {
  return DAY_NAME_TO_INDEX[day.trim().toLowerCase()] ?? -1
}

/**
 * Group raw API entries for a single doctor into per-day schedule.
 * Windows remain in doctor-local minutes; conversion to UTC happens at slot generation.
 */
export function groupScheduleByDay(entries: RawScheduleEntry[]): ScheduleDay[] {
  const dayMap = new Map<number, { start: number; end: number }[]>()

  for (const entry of entries) {
    const dow = normalizeDayName(entry.day_of_week)
    if (dow < 0) continue
    const start = parseTimeToMinutes(entry.available_at)
    const end = parseTimeToMinutes(entry.available_until)
    if (isNaN(start) || isNaN(end) || end <= start) continue

    if (!dayMap.has(dow)) dayMap.set(dow, [])
    dayMap.get(dow)!.push({ start, end })
  }

  // Mon(1)..Sun(0) ordering: 1,2,3,4,5,6,0
  const dayOrder = [1, 2, 3, 4, 5, 6, 0]
  const result: ScheduleDay[] = []
  for (const d of dayOrder) {
    const windows = dayMap.get(d)
    if (windows?.length) {
      windows.sort((a, b) => a.start - b.start)
      result.push({ dayOfWeek: d, windows })
    }
  }
  return result
}

/**
 * Generate 30-minute slots for a specific date from schedule windows.
 * Slot times are generated in doctor-local time then converted to UTC.
 */
export function generateSlotsForDate(
  doctorId: DoctorId,
  date: ISODateString,
  windows: { start: number; end: number }[],
  timezone: string,
): Slot[] {
  const slots: Slot[] = []
  for (const w of windows) {
    let cursor = w.start
    while (cursor + SLOT_DURATION_MIN <= w.end) {
      const localStart = minutesToTime(cursor)
      const localEnd = minutesToTime(cursor + SLOT_DURATION_MIN)
      const utcStart = toUtc(date, localStart, timezone)
      const utcEnd = toUtc(date, localEnd, timezone)
      slots.push({
        doctorId,
        date: utcStart.utcDate,
        start: utcStart.utcTime,
        end: utcEnd.utcTime,
      })
      cursor += SLOT_DURATION_MIN
    }
  }
  return slots
}

/**
 * Get the dates for the current week starting from a reference date,
 * returning only dates that match the doctor's schedule days.
 */
export function getWeekDates(weekStart: Date): { date: ISODateString; dayOfWeek: number }[] {
  const dates: { date: ISODateString; dayOfWeek: number }[] = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + i)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, "0")
    const day = String(d.getDate()).padStart(2, "0")
    const iso = `${y}-${m}-${day}`
    dates.push({ date: iso, dayOfWeek: d.getDay() })
  }
  return dates
}

/**
 * Get the Monday of the week containing the given date.
 */
export function getWeekStartMonday(date: Date = new Date()): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  d.setHours(0, 0, 0, 0)
  return d
}

/**
 * Returns an object mapping every date in the given year-month
 * whose day-of-week is NOT in availableDaysOfWeek to `true`.
 * Used to build disabled date marks for the calendar.
 */
export function getDisabledDatesForMonth(
  year: number,
  month: number,
  availableDaysOfWeek: Set<number>,
): Record<string, boolean> {
  const disabled: Record<string, boolean> = {}
  const daysInMonth = new Date(year, month, 0).getDate()
  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month - 1, day)
    if (!availableDaysOfWeek.has(d.getDay())) {
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, "0")
      const dd = String(d.getDate()).padStart(2, "0")
      disabled[`${y}-${m}-${dd}`] = true
    }
  }
  return disabled
}
