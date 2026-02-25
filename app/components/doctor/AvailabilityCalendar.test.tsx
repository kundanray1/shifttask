import { render, fireEvent } from "@testing-library/react-native"
import { SafeAreaProvider } from "react-native-safe-area-context"

import { ThemeProvider } from "@/theme/context"

import { AvailabilityCalendar } from "./AvailabilityCalendar"

const insets = {
  frame: { x: 0, y: 0, width: 0, height: 0 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
}

function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaProvider initialMetrics={insets}>
      <ThemeProvider>{children}</ThemeProvider>
    </SafeAreaProvider>
  )
}

describe("AvailabilityCalendar", () => {
  const onDayPress = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("marks inactive days as disabled in markedDates", () => {
    const { getByTestId } = render(
      <AvailabilityCalendar
        selectedDate="2025-01-06"
        availableDaysOfWeek={new Set([1])}
        onDayPress={onDayPress}
      />,
      { wrapper: Wrapper },
    )
    const markedText = getByTestId("calendar-marked-dates")
    const markedDates = JSON.parse(markedText.props.children)
    expect(markedDates["2025-01-07"]).toEqual(
      expect.objectContaining({ disabled: true, disableTouchEvent: true }),
    )
  })

  it("does not call onDayPress for unavailable days", () => {
    const { getByTestId } = render(
      <AvailabilityCalendar
        selectedDate="2025-01-06"
        availableDaysOfWeek={new Set([3])}
        onDayPress={onDayPress}
      />,
      { wrapper: Wrapper },
    )
    fireEvent.press(getByTestId("calendar-day-press"))
    expect(onDayPress).not.toHaveBeenCalled()
  })

  it("disables all month days when no availability exists", () => {
    const { getByTestId } = render(
      <AvailabilityCalendar
        selectedDate={null}
        availableDaysOfWeek={new Set<number>()}
        onDayPress={onDayPress}
      />,
      { wrapper: Wrapper },
    )
    const markedText = getByTestId("calendar-marked-dates")
    const markedDates = JSON.parse(markedText.props.children)
    const now = new Date()
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
    const disabledCount = Object.values(markedDates).filter((v: any) => v.disabled === true).length
    expect(disabledCount).toBe(daysInMonth)
  })
})
