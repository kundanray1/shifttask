import { formatInTimeZone } from "date-fns-tz"
import { fromZonedTime } from "date-fns-tz"

import type { ISODateString, TimeString } from "@/types"

function pad(n: number): string {
  return String(n).padStart(2, "0")
}

function getDeviceTimezone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone
}

/**
 * Extract a friendly city name from an IANA timezone identifier.
 * "Australia/Melbourne" → "Melbourne", "America/New_York" → "New York"
 */
function cityFromIana(iana: string): string {
  const city = iana.split("/").pop() ?? iana
  return city.replace(/_/g, " ")
}

/**
 * Get the current GMT offset string for a timezone (e.g. "GMT+11", "GMT-5").
 */
function gmtOffset(timezone: string = getDeviceTimezone()): string {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: timezone,
    timeZoneName: "shortOffset",
  }).formatToParts(new Date())
  return parts.find((p) => p.type === "timeZoneName")?.value ?? timezone
}

/**
 * Convert a doctor-local date+time into UTC date+time.
 * e.g. "2025-01-06" + "09:00" in "Australia/Sydney" → { utcDate: "2025-01-05", utcTime: "22:00" }
 */
export function toUtc(
  date: ISODateString,
  time: TimeString,
  doctorTimezone: string,
): { utcDate: ISODateString; utcTime: TimeString } {
  const utc = fromZonedTime(`${date}T${time}:00`, doctorTimezone)
  return {
    utcDate: `${utc.getUTCFullYear()}-${pad(utc.getUTCMonth() + 1)}-${pad(utc.getUTCDate())}`,
    utcTime: `${pad(utc.getUTCHours())}:${pad(utc.getUTCMinutes())}`,
  }
}

/**
 * Format a UTC time for display in a target timezone (defaults to device local).
 * Returns "h:mm AM/PM" format.
 */
export function utcToLocalDisplay(
  utcDate: ISODateString,
  utcTime: TimeString,
  displayTimezone: string = getDeviceTimezone(),
): string {
  return formatInTimeZone(new Date(`${utcDate}T${utcTime}:00Z`), displayTimezone, "h:mm a")
}

/**
 * Format a UTC date+time for display as a readable date in a target timezone.
 * Returns "EEE, MMM d, yyyy" format (e.g. "Mon, Jan 6, 2025").
 */
export function utcToLocalDate(
  utcDate: ISODateString,
  utcTime: TimeString,
  displayTimezone: string = getDeviceTimezone(),
): string {
  return formatInTimeZone(
    new Date(`${utcDate}T${utcTime}:00Z`),
    displayTimezone,
    "EEE, MMM d, yyyy",
  )
}

/**
 * Get minutes since midnight in a target timezone from UTC.
 * Used for morning/afternoon/evening slot categorization in local time.
 */
export function utcToLocalMinutes(
  utcDate: ISODateString,
  utcTime: TimeString,
  displayTimezone: string = getDeviceTimezone(),
): number {
  const localStr = formatInTimeZone(new Date(`${utcDate}T${utcTime}:00Z`), displayTimezone, "HH:mm")
  const [h, m] = localStr.split(":").map(Number)
  return h * 60 + m
}

/**
 * Get the short timezone abbreviation (e.g. "AEDT", "EST") for a given
 * IANA timezone at a specific UTC instant.
 */
export function getTimezoneAbbr(
  utcDate: ISODateString,
  utcTime: TimeString,
  timezone: string = getDeviceTimezone(),
): string {
  const date = new Date(`${utcDate}T${utcTime}:00Z`)
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: timezone,
    timeZoneName: "short",
  }).formatToParts(date)
  return parts.find((p) => p.type === "timeZoneName")?.value ?? timezone
}

/**
 * Short offset label for inline bracket use, e.g. "GMT+11".
 */
export function getDeviceTimezoneAbbr(): string {
  return gmtOffset()
}

/**
 * Full timezone label for headers: "Melbourne (GMT+11)".
 * Extracts the city name from the device's IANA timezone identifier
 * and appends the current GMT offset.
 */
export function getDeviceTimezoneLabel(): string {
  const tz = getDeviceTimezone()
  const city = cityFromIana(tz)
  const offset = gmtOffset(tz)
  return `${city} (${offset})`
}
