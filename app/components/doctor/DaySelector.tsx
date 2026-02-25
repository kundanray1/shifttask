import { memo } from "react"
import { Pressable, ScrollView, TextStyle, View, ViewStyle } from "react-native"

import { Text } from "@/components/Text"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"

const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

interface DaySelectorProps {
  dates: { date: string; dayOfWeek: number }[]
  selectedDate: string | null
  onSelect: (date: string, dayOfWeek: number) => void
}

export const DaySelector = memo(function DaySelector({
  dates,
  selectedDate,
  onSelect,
}: DaySelectorProps) {
  const { themed, theme } = useAppTheme()

  return (
    <View testID="day-selector">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={themed($scroll)}
      >
        {dates.map((d) => {
          const isSelected = d.date === selectedDate
          const dayNum = new Date(d.date + "T00:00:00").getDate()
          return (
            <Pressable
              key={d.date}
              testID={`day-${d.date}`}
              onPress={() => onSelect(d.date, d.dayOfWeek)}
              style={({ pressed }) => [
                themed($dayPill),
                isSelected && { backgroundColor: theme.colors.tint },
                pressed && !isSelected && themed($dayPillPressed),
              ]}
              accessibilityRole="button"
              accessibilityLabel={`${SHORT_DAYS[d.dayOfWeek]} ${dayNum}`}
              accessibilityState={{ selected: isSelected }}
            >
              <Text
                text={SHORT_DAYS[d.dayOfWeek]}
                style={[themed($dayLabel), isSelected && themed($dayLabelSelected)]}
              />
              <Text
                text={String(dayNum)}
                style={[themed($dayNum), isSelected && themed($dayNumSelected)]}
              />
            </Pressable>
          )
        })}
      </ScrollView>
    </View>
  )
})

const $scroll: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  paddingHorizontal: spacing.lg,
  gap: spacing.xs,
})

const $dayPill: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  alignItems: "center",
  paddingVertical: spacing.sm,
  paddingHorizontal: spacing.md,
  borderRadius: spacing.sm,
  backgroundColor: colors.palette.neutral200,
  minWidth: 52,
})

const $dayPillPressed: ThemedStyle<ViewStyle> = ({ colors }) => ({
  backgroundColor: colors.palette.neutral300,
})

const $dayLabel: ThemedStyle<TextStyle> = ({ colors }) => ({
  fontSize: 12,
  fontWeight: "500",
  color: colors.textDim,
  marginBottom: 2,
})

const $dayLabelSelected: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.palette.neutral100,
})

const $dayNum: ThemedStyle<TextStyle> = ({ colors }) => ({
  fontSize: 18,
  fontWeight: "700",
  color: colors.text,
})

const $dayNumSelected: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.palette.neutral100,
})
