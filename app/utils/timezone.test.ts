import { toUtc, utcToLocalDisplay, utcToLocalDate, utcToLocalMinutes } from "./timezone"

describe("toUtc", () => {
  it("converts Sydney summer time (AEDT, UTC+11) to UTC", () => {
    // Jan 6, 2025 is AEDT (UTC+11) in Sydney
    const result = toUtc("2025-01-06", "09:00", "Australia/Sydney")
    expect(result.utcDate).toBe("2025-01-05")
    expect(result.utcTime).toBe("22:00")
  })

  it("converts Sydney winter time (AEST, UTC+10) to UTC", () => {
    // Jul 6, 2025 is AEST (UTC+10) in Sydney
    const result = toUtc("2025-07-07", "09:00", "Australia/Sydney")
    expect(result.utcDate).toBe("2025-07-06")
    expect(result.utcTime).toBe("23:00")
  })

  it("converts Perth time (AWST, UTC+8, no DST) to UTC", () => {
    const result = toUtc("2025-01-06", "09:00", "Australia/Perth")
    expect(result.utcDate).toBe("2025-01-06")
    expect(result.utcTime).toBe("01:00")
  })

  it("converts Darwin time (ACST, UTC+9:30, no DST) to UTC", () => {
    const result = toUtc("2025-01-06", "17:30", "Australia/Darwin")
    expect(result.utcDate).toBe("2025-01-06")
    expect(result.utcTime).toBe("08:00")
  })

  it("handles UTC timezone as no-op", () => {
    const result = toUtc("2025-06-15", "14:00", "UTC")
    expect(result.utcDate).toBe("2025-06-15")
    expect(result.utcTime).toBe("14:00")
  })

  it("handles midnight crossing (date shifts backwards)", () => {
    // 1:00 AM in Sydney (AEDT, UTC+11) = 2:00 PM previous day UTC
    const result = toUtc("2025-01-06", "01:00", "Australia/Sydney")
    expect(result.utcDate).toBe("2025-01-05")
    expect(result.utcTime).toBe("14:00")
  })
})

describe("utcToLocalDisplay", () => {
  it("formats UTC time for Sydney timezone", () => {
    // UTC 22:00 on Jan 5 = 9:00 AM Jan 6 in Sydney (AEDT)
    const result = utcToLocalDisplay("2025-01-05", "22:00", "Australia/Sydney")
    expect(result).toBe("9:00 AM")
  })

  it("formats UTC time for New York timezone", () => {
    // UTC 22:00 on Jan 5 = 5:00 PM Jan 5 in New York (EST, UTC-5)
    const result = utcToLocalDisplay("2025-01-05", "22:00", "America/New_York")
    expect(result).toBe("5:00 PM")
  })

  it("same UTC slot displays differently per timezone", () => {
    const utcDate = "2025-01-05"
    const utcTime = "22:00"
    const sydney = utcToLocalDisplay(utcDate, utcTime, "Australia/Sydney")
    const nyc = utcToLocalDisplay(utcDate, utcTime, "America/New_York")
    const london = utcToLocalDisplay(utcDate, utcTime, "Europe/London")

    expect(sydney).toBe("9:00 AM")
    expect(nyc).toBe("5:00 PM")
    expect(london).toBe("10:00 PM")
  })

  it("formats noon UTC correctly", () => {
    expect(utcToLocalDisplay("2025-06-15", "12:00", "UTC")).toBe("12:00 PM")
  })

  it("formats midnight UTC correctly", () => {
    expect(utcToLocalDisplay("2025-06-15", "00:00", "UTC")).toBe("12:00 AM")
  })
})

describe("utcToLocalDate", () => {
  it("converts UTC date to Sydney local date (crosses midnight)", () => {
    // UTC Jan 5 22:00 = Jan 6 in Sydney
    const result = utcToLocalDate("2025-01-05", "22:00", "Australia/Sydney")
    expect(result).toContain("Jan")
    expect(result).toContain("6")
    expect(result).toContain("2025")
  })

  it("keeps same date when no midnight crossing", () => {
    const result = utcToLocalDate("2025-06-15", "12:00", "UTC")
    expect(result).toContain("Jun")
    expect(result).toContain("15")
    expect(result).toContain("2025")
  })
})

describe("utcToLocalMinutes", () => {
  it("returns local minutes since midnight for Sydney", () => {
    // UTC 22:00 Jan 5 = 9:00 AM Jan 6 Sydney (AEDT) = 540 minutes
    const mins = utcToLocalMinutes("2025-01-05", "22:00", "Australia/Sydney")
    expect(mins).toBe(540)
  })

  it("returns local minutes for New York", () => {
    // UTC 22:00 Jan 5 = 5:00 PM Jan 5 NYC (EST) = 1020 minutes
    const mins = utcToLocalMinutes("2025-01-05", "22:00", "America/New_York")
    expect(mins).toBe(1020)
  })

  it("returns 0 for midnight in UTC", () => {
    expect(utcToLocalMinutes("2025-06-15", "00:00", "UTC")).toBe(0)
  })
})

describe("UTC double-booking prevention across timezones", () => {
  it("produces identical UTC slot keys regardless of which timezone views it", () => {
    // A slot created from Sydney doctor availability
    const slot = toUtc("2025-01-06", "09:00", "Australia/Sydney")

    // The SlotKey is based on UTC values: "doctorId|2025-01-05|22:00"
    // This is the same key whether the device is in NYC, London, or Sydney
    const slotKeyBase = `${slot.utcDate}|${slot.utcTime}`
    expect(slotKeyBase).toBe("2025-01-05|22:00")

    // Regardless of display timezone, the underlying UTC key is identical
    const displaySydney = utcToLocalDisplay(slot.utcDate, slot.utcTime, "Australia/Sydney")
    const displayNYC = utcToLocalDisplay(slot.utcDate, slot.utcTime, "America/New_York")

    expect(displaySydney).not.toBe(displayNYC)
    // But the slot key for booking comparison is always the same UTC-based key
    expect(slotKeyBase).toBe("2025-01-05|22:00")
  })
})
