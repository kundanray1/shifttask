import { memo, useCallback, useMemo, useState } from "react"
import { TextStyle, View, ViewStyle } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { Calendar, DateData } from "react-native-calendars"
import type { MarkedDates } from "react-native-calendars/src/types"

import { Text } from "@/components/Text"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"
import { getDisabledDatesForMonth } from "@/utils/slotUtils"

interface AvailabilityCalendarProps {
  selectedDate: string | null
  availableDaysOfWeek: Set<number>
  onDayPress: (dateString: string) => void
}

function formatHeaderDate(dateString: string): string {
  const d = new Date(dateString + "T12:00:00")
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ]
  return `${days[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}`
}

function yearMonthFromDate(dateStr: string | null): { year: number; month: number } {
  if (dateStr) {
    const [y, m] = dateStr.split("-").map(Number)
    if (y && m) return { year: y, month: m }
  }
  const d = new Date()
  return { year: d.getFullYear(), month: d.getMonth() + 1 }
}

export const AvailabilityCalendar = memo(function AvailabilityCalendar({
  selectedDate,
  availableDaysOfWeek,
  onDayPress,
}: AvailabilityCalendarProps) {
  const { themed, theme } = useAppTheme()
  const { colors } = theme

  const todayString = useMemo(() => {
    const d = new Date()
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, "0")
    const day = String(d.getDate()).padStart(2, "0")
    return `${y}-${m}-${day}`
  }, [])

  const [visibleMonth, setVisibleMonth] = useState(() => yearMonthFromDate(selectedDate))

  const handleMonthChange = useCallback((month: DateData) => {
    setVisibleMonth({ year: month.year, month: month.month })
  }, [])

  const markedDates: MarkedDates = useMemo(() => {
    const disabled = getDisabledDatesForMonth(
      visibleMonth.year,
      visibleMonth.month,
      availableDaysOfWeek,
    )

    const marks: MarkedDates = {}
    for (const dateStr of Object.keys(disabled)) {
      marks[dateStr] = {
        disabled: true,
        disableTouchEvent: true,
      }
    }

    if (selectedDate) {
      const existing = marks[selectedDate] ?? {}
      marks[selectedDate] = {
        ...existing,
        selected: true,
        selectedColor: colors.tint,
        selectedTextColor: colors.palette.neutral100,
        disabled: false,
        disableTouchEvent: false,
      }
    }

    return marks
  }, [visibleMonth, availableDaysOfWeek, selectedDate, colors.tint, colors.palette.neutral100])

  const handleDayPress = useCallback(
    (day: DateData) => {
      const d = new Date(day.dateString + "T12:00:00")
      const dow = d.getDay()
      if (availableDaysOfWeek.has(dow)) {
        onDayPress(day.dateString)
      }
    },
    [availableDaysOfWeek, onDayPress],
  )

  const calendarTheme = useMemo(
    () => ({
      backgroundColor: colors.palette.neutral100,
      calendarBackground: colors.palette.neutral100,
      textSectionTitleColor: colors.textDim,
      selectedDayBackgroundColor: colors.tint,
      selectedDayTextColor: colors.palette.neutral100,
      todayTextColor: colors.tint,
      dayTextColor: colors.text,
      textDisabledColor: colors.palette.neutral400,
      disabledDotColor: colors.palette.neutral400,
      arrowColor: colors.text,
      monthTextColor: colors.text,
      textDayFontSize: 15,
      textMonthFontSize: 16,
      textDayHeaderFontSize: 13,
      textDayFontWeight: "500" as const,
      textMonthFontWeight: "600" as const,
      textDayHeaderFontWeight: "500" as const,
    }),
    [colors],
  )

  return (
    <View style={themed($container)} testID="availability-calendar">
      {selectedDate && (
        <View style={themed($dateHeader)} testID="calendar-date-header">
          <Ionicons name="calendar-outline" size={18} color={colors.tint} />
          <Text
            text={formatHeaderDate(selectedDate)}
            preset="bold"
            style={themed($dateHeaderText)}
          />
        </View>
      )}
      <Calendar
        testID="calendar-widget"
        current={selectedDate ?? todayString}
        onDayPress={handleDayPress}
        minDate={todayString}
        onMonthChange={handleMonthChange}
        markedDates={markedDates}
        enableSwipeMonths
        disableAllTouchEventsForDisabledDays
        theme={calendarTheme}
        style={themed($calendar)}
        accessibilityLabel="Availability calendar"
      />
    </View>
  )
})

const $container: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  backgroundColor: colors.palette.neutral100,
  borderRadius: spacing.sm,
  marginHorizontal: spacing.md,
  marginTop: spacing.sm,
  overflow: "hidden",
  borderWidth: 0.5,
  borderColor: colors.separator,
})

const $dateHeader: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.xs,
  paddingHorizontal: spacing.md,
  paddingTop: spacing.md,
  paddingBottom: spacing.xxs,
})

const $dateHeaderText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.text,
  fontSize: 15,
})

const $calendar: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  paddingBottom: spacing.xs,
})
