/**
 * A schedule window: one day with start and end time.
 * Day is 0–6 (Sunday–Saturday) or 0–6 (Monday–Sunday) per API; order preserved Mon–Sun in slot derivation.
 * Start/end are local time strings (e.g. "09:00", "17:00").
 */
export interface ScheduleWindow {
  day: number
  start: string
  end: string
}
