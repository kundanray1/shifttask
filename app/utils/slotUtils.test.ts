import {
  parseTimeToMinutes,
  minutesToTime,
  normalizeDayName,
  groupScheduleByDay,
  generateSlotsForDate,
  getWeekStartMonday,
  getWeekDates,
  getDisabledDatesForMonth,
} from "./slotUtils"

describe("parseTimeToMinutes", () => {
  it("parses 9:00AM correctly", () => {
    expect(parseTimeToMinutes("9:00AM")).toBe(540)
  })

  it("parses 5:30PM correctly", () => {
    expect(parseTimeToMinutes("5:30PM")).toBe(1050)
  })

  it("handles leading spaces", () => {
    expect(parseTimeToMinutes(" 9:00AM")).toBe(540)
  })

  it("parses 12:00AM as midnight (0)", () => {
    expect(parseTimeToMinutes("12:00AM")).toBe(0)
  })

  it("parses 12:00PM as noon (720)", () => {
    expect(parseTimeToMinutes("12:00PM")).toBe(720)
  })

  it("parses 12:30PM correctly", () => {
    expect(parseTimeToMinutes("12:30PM")).toBe(750)
  })

  it("returns NaN for invalid input", () => {
    expect(parseTimeToMinutes("invalid")).toBeNaN()
    expect(parseTimeToMinutes("")).toBeNaN()
    expect(parseTimeToMinutes("25:00AM")).toBeNaN()
  })

  it("is case insensitive", () => {
    expect(parseTimeToMinutes("9:00am")).toBe(540)
    expect(parseTimeToMinutes("5:30pm")).toBe(1050)
  })
})

describe("minutesToTime", () => {
  it("converts 0 to 00:00", () => {
    expect(minutesToTime(0)).toBe("00:00")
  })

  it("converts 540 to 09:00", () => {
    expect(minutesToTime(540)).toBe("09:00")
  })

  it("converts 810 to 13:30", () => {
    expect(minutesToTime(810)).toBe("13:30")
  })
})

describe("normalizeDayName", () => {
  it("maps day names to JS day-of-week indices", () => {
    expect(normalizeDayName("Monday")).toBe(1)
    expect(normalizeDayName("Sunday")).toBe(0)
    expect(normalizeDayName("saturday")).toBe(6)
  })

  it("handles leading/trailing spaces", () => {
    expect(normalizeDayName(" Tuesday ")).toBe(2)
  })

  it("returns -1 for unknown day", () => {
    expect(normalizeDayName("Funday")).toBe(-1)
  })
})

describe("generateSlotsForDate", () => {
  it("generates UTC-based slots from doctor-local windows", () => {
    // Doctor in UTC: 9:00-11:00 local = 9:00-11:00 UTC
    const slots = generateSlotsForDate("doc1", "2025-01-06", [{ start: 540, end: 660 }], "UTC")
    expect(slots).toHaveLength(4)
    expect(slots[0]).toEqual({
      doctorId: "doc1",
      date: "2025-01-06",
      start: "09:00",
      end: "09:30",
    })
    expect(slots[3]).toEqual({
      doctorId: "doc1",
      date: "2025-01-06",
      start: "10:30",
      end: "11:00",
    })
  })

  it("shifts date when converting to UTC crosses midnight", () => {
    // Doctor in Sydney (AEDT, UTC+11): Jan 6 9:00AM local = Jan 5 22:00 UTC
    const slots = generateSlotsForDate(
      "doc1",
      "2025-01-06",
      [{ start: 540, end: 570 }],
      "Australia/Sydney",
    )
    expect(slots).toHaveLength(1)
    expect(slots[0].date).toBe("2025-01-05")
    expect(slots[0].start).toBe("22:00")
    expect(slots[0].end).toBe("22:30")
  })

  it("generates exactly one slot for a 30-minute window", () => {
    const slots = generateSlotsForDate("doc1", "2025-01-06", [{ start: 540, end: 570 }], "UTC")
    expect(slots).toHaveLength(1)
    expect(slots[0].start).toBe("09:00")
    expect(slots[0].end).toBe("09:30")
  })

  it("generates no slots for a window shorter than 30 minutes", () => {
    const slots = generateSlotsForDate("doc1", "2025-01-06", [{ start: 540, end: 560 }], "UTC")
    expect(slots).toHaveLength(0)
  })

  it("handles end time not aligned to 30 minutes", () => {
    const slots = generateSlotsForDate("doc1", "2025-01-06", [{ start: 540, end: 615 }], "UTC")
    expect(slots).toHaveLength(2)
    expect(slots[1].end).toBe("10:00")
  })

  it("handles multiple windows in one day", () => {
    const slots = generateSlotsForDate(
      "doc1",
      "2025-01-06",
      [
        { start: 540, end: 600 },
        { start: 720, end: 810 },
      ],
      "UTC",
    )
    expect(slots).toHaveLength(5)
  })

  it("returns empty for empty windows", () => {
    expect(generateSlotsForDate("doc1", "2025-01-06", [], "UTC")).toEqual([])
  })

  it("produces different UTC times for same local time in different timezones", () => {
    const sydneySlots = generateSlotsForDate(
      "doc1",
      "2025-01-06",
      [{ start: 540, end: 570 }],
      "Australia/Sydney",
    )
    const perthSlots = generateSlotsForDate(
      "doc1",
      "2025-01-06",
      [{ start: 540, end: 570 }],
      "Australia/Perth",
    )

    expect(sydneySlots[0].start).not.toBe(perthSlots[0].start)
    // Sydney AEDT (UTC+11): 9:00 -> 22:00 UTC (prev day)
    expect(sydneySlots[0].start).toBe("22:00")
    // Perth AWST (UTC+8): 9:00 -> 01:00 UTC (same day)
    expect(perthSlots[0].start).toBe("01:00")
  })
})

describe("groupScheduleByDay", () => {
  it("groups entries by day of week in Mon-Sun order", () => {
    const entries = [
      { day_of_week: "Friday", available_at: "9:00AM", available_until: "5:00PM" },
      { day_of_week: "Monday", available_at: "8:00AM", available_until: "4:00PM" },
    ]
    const result = groupScheduleByDay(entries)
    expect(result).toHaveLength(2)
    expect(result[0].dayOfWeek).toBe(1) // Monday first
    expect(result[1].dayOfWeek).toBe(5) // Friday second
  })

  it("skips entries with invalid day names", () => {
    const entries = [{ day_of_week: "Funday", available_at: "9:00AM", available_until: "5:00PM" }]
    expect(groupScheduleByDay(entries)).toHaveLength(0)
  })

  it("skips entries with invalid times", () => {
    const entries = [{ day_of_week: "Monday", available_at: "invalid", available_until: "5:00PM" }]
    expect(groupScheduleByDay(entries)).toHaveLength(0)
  })

  it("skips entries where end <= start", () => {
    const entries = [{ day_of_week: "Monday", available_at: "5:00PM", available_until: "9:00AM" }]
    expect(groupScheduleByDay(entries)).toHaveLength(0)
  })

  it("merges multiple windows for the same day", () => {
    const entries = [
      { day_of_week: "Monday", available_at: "9:00AM", available_until: "12:00PM" },
      { day_of_week: "Monday", available_at: "1:00PM", available_until: "5:00PM" },
    ]
    const result = groupScheduleByDay(entries)
    expect(result).toHaveLength(1)
    expect(result[0].windows).toHaveLength(2)
  })

  it("returns empty for empty input", () => {
    expect(groupScheduleByDay([])).toEqual([])
  })
})

describe("getWeekStartMonday", () => {
  it("returns the Monday of the given week", () => {
    const wed = new Date(2025, 0, 8)
    const mon = getWeekStartMonday(wed)
    expect(mon.getDay()).toBe(1)
    expect(mon.getDate()).toBe(6)
  })

  it("returns same day when given a Monday", () => {
    const mon = new Date(2025, 0, 6)
    const result = getWeekStartMonday(mon)
    expect(result.getDay()).toBe(1)
    expect(result.getDate()).toBe(6)
  })

  it("handles Sunday (goes back to previous Monday)", () => {
    const sun = new Date(2025, 0, 12)
    const result = getWeekStartMonday(sun)
    expect(result.getDay()).toBe(1)
    expect(result.getDate()).toBe(6)
  })
})

describe("getWeekDates", () => {
  it("returns 7 dates starting from the given date", () => {
    const mon = new Date(2025, 0, 6)
    const dates = getWeekDates(mon)
    expect(dates).toHaveLength(7)
    expect(dates[0].date).toBe("2025-01-06")
    expect(dates[6].date).toBe("2025-01-12")
  })

  it("returns correct day-of-week for each date", () => {
    const mon = new Date(2025, 0, 6)
    const dates = getWeekDates(mon)
    expect(dates[0].dayOfWeek).toBe(1) // Monday
    expect(dates[6].dayOfWeek).toBe(0) // Sunday
  })
})

describe("getDisabledDatesForMonth", () => {
  it("marks all days as disabled when no days are available", () => {
    const disabled = getDisabledDatesForMonth(2025, 1, new Set<number>())
    expect(Object.keys(disabled)).toHaveLength(31)
    expect(disabled["2025-01-01"]).toBe(true)
    expect(disabled["2025-01-31"]).toBe(true)
  })

  it("marks no days as disabled when all days are available", () => {
    const allDays = new Set([0, 1, 2, 3, 4, 5, 6])
    const disabled = getDisabledDatesForMonth(2025, 1, allDays)
    expect(Object.keys(disabled)).toHaveLength(0)
  })

  it("correctly disables weekends when only weekdays available", () => {
    const weekdays = new Set([1, 2, 3, 4, 5])
    const disabled = getDisabledDatesForMonth(2025, 1, weekdays)
    expect(Object.keys(disabled)).toHaveLength(8)
    expect(disabled["2025-01-04"]).toBe(true)
    expect(disabled["2025-01-05"]).toBe(true)
    expect(disabled["2025-01-06"]).toBeUndefined()
  })

  it("handles February correctly (non-leap year)", () => {
    const monWed = new Set([1, 3])
    const disabled = getDisabledDatesForMonth(2025, 2, monWed)
    expect(Object.keys(disabled)).toHaveLength(20)
    expect(disabled["2025-02-03"]).toBeUndefined()
    expect(disabled["2025-02-04"]).toBe(true)
    expect(disabled["2025-02-05"]).toBeUndefined()
  })

  it("handles February leap year", () => {
    const allDays = new Set([0, 1, 2, 3, 4, 5, 6])
    const disabled = getDisabledDatesForMonth(2024, 2, allDays)
    expect(Object.keys(disabled)).toHaveLength(0)
  })

  it("produces correct date format YYYY-MM-DD", () => {
    const disabled = getDisabledDatesForMonth(2025, 3, new Set<number>())
    const keys = Object.keys(disabled)
    expect(keys[0]).toBe("2025-03-01")
    expect(keys[keys.length - 1]).toBe("2025-03-31")
  })

  it("only marks days outside the available set", () => {
    const sundayOnly = new Set([0])
    const disabled = getDisabledDatesForMonth(2025, 1, sundayOnly)
    expect(Object.keys(disabled)).toHaveLength(27)
    expect(disabled["2025-01-05"]).toBeUndefined()
    expect(disabled["2025-01-06"]).toBe(true)
  })
})
