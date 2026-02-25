import { memo, useMemo } from "react"
import { Pressable, TextStyle, View, ViewStyle } from "react-native"
import { Ionicons } from "@expo/vector-icons"

import { Text } from "@/components/Text"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"
import type { Slot } from "@/types"
import { slotKey } from "@/types"
import { utcToLocalDisplay, utcToLocalMinutes } from "@/utils/timezone"

interface SlotGridProps {
  slots: Slot[]
  selectedSlot: Slot | null
  bookedSlotKeys: Set<string>
  onSlotPress: (slot: Slot) => void
}

interface TimeSection {
  key: string
  labelTx: string
  rangeTx: string
  icon: keyof typeof Ionicons.glyphMap
  iconColor: string
  slots: Slot[]
}

export const SlotGrid = memo(function SlotGrid({
  slots,
  selectedSlot,
  bookedSlotKeys,
  onSlotPress,
}: SlotGridProps) {
  const { themed, theme } = useAppTheme()
  const { colors } = theme

  const sections: TimeSection[] = useMemo(() => {
    const morning: Slot[] = []
    const afternoon: Slot[] = []
    const evening: Slot[] = []

    for (const s of slots) {
      const localMins = utcToLocalMinutes(s.date, s.start)
      if (localMins < 720) morning.push(s)
      else if (localMins < 1020) afternoon.push(s)
      else evening.push(s)
    }

    const result: TimeSection[] = []
    if (morning.length) {
      result.push({
        key: "morning",
        labelTx: "doctorDetailScreen:morning",
        rangeTx: "doctorDetailScreen:morningRange",
        icon: "sunny-outline",
        iconColor: colors.iconMorning,
        slots: morning,
      })
    }
    if (afternoon.length) {
      result.push({
        key: "afternoon",
        labelTx: "doctorDetailScreen:afternoon",
        rangeTx: "doctorDetailScreen:afternoonRange",
        icon: "partly-sunny-outline",
        iconColor: colors.iconMorning,
        slots: afternoon,
      })
    }
    if (evening.length) {
      result.push({
        key: "evening",
        labelTx: "doctorDetailScreen:evening",
        rangeTx: "doctorDetailScreen:eveningRange",
        icon: "moon-outline",
        iconColor: colors.iconEvening,
        slots: evening,
      })
    }
    return result
  }, [slots, colors.iconMorning, colors.iconEvening])

  if (!sections.length) return null

  return (
    <View testID="slot-grid">
      {sections.map((section) => (
        <View key={section.key} style={themed($section)} testID={`slot-section-${section.key}`}>
          <View style={themed($sectionHeader)}>
            <View style={themed($sectionLeft)}>
              <Ionicons name={section.icon} size={18} color={section.iconColor} />
              <Text tx={section.labelTx as any} preset="bold" style={themed($sectionLabel)} />
            </View>
            <Text tx={section.rangeTx as any} size="xs" style={themed($sectionRange)} />
          </View>

          <View style={themed($grid)}>
            {section.slots.map((slot) => {
              const key = slotKey(slot.doctorId, slot.date, slot.start)
              const isBooked = bookedSlotKeys.has(key)
              const isSelected =
                !isBooked && selectedSlot?.start === slot.start && selectedSlot?.date === slot.date
              const displayTime = utcToLocalDisplay(slot.date, slot.start)
              return (
                <Pressable
                  key={slot.start}
                  testID={`slot-pill-${slot.start}`}
                  onPress={() => !isBooked && onSlotPress(slot)}
                  disabled={isBooked}
                  style={({ pressed }) => [
                    themed($pill),
                    isBooked && themed($pillBooked),
                    isSelected && { borderColor: colors.tint, borderWidth: 2 },
                    pressed && !isBooked && themed($pillPressed),
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={isBooked ? `${displayTime} – Booked` : `Book ${displayTime}`}
                  accessibilityState={{ selected: isSelected, disabled: isBooked }}
                >
                  <Text
                    text={displayTime}
                    style={[
                      themed($pillText),
                      isBooked && themed($pillTextBooked),
                      isSelected && { color: colors.tint },
                    ]}
                  />
                  {isBooked && (
                    <Ionicons
                      name="checkmark"
                      size={12}
                      color={colors.palette.neutral400}
                      testID={`slot-booked-icon-${slot.start}`}
                    />
                  )}
                </Pressable>
              )
            })}
          </View>
        </View>
      ))}
    </View>
  )
})

const $section: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  marginBottom: spacing.md,
})

const $sectionHeader: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: spacing.sm,
})

const $sectionLeft: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.xs,
})

const $sectionLabel: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.text,
  fontSize: 15,
  textTransform: "uppercase",
})

const $sectionRange: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
})

const $grid: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  flexWrap: "wrap",
  gap: spacing.xs,
})

const $pill: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  paddingVertical: spacing.sm,
  paddingHorizontal: spacing.xs,
  borderRadius: spacing.xs,
  borderWidth: 1,
  borderColor: colors.separator,
  backgroundColor: colors.palette.neutral100,
  minWidth: "30%",
  alignItems: "center",
  flexDirection: "row",
  justifyContent: "center",
  gap: 4,
})

const $pillBooked: ThemedStyle<ViewStyle> = ({ colors }) => ({
  backgroundColor: colors.palette.neutral200,
  opacity: 0.6,
})

const $pillPressed: ThemedStyle<ViewStyle> = ({ colors }) => ({
  backgroundColor: colors.palette.neutral200,
})

const $pillText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.text,
  fontSize: 14,
  fontWeight: "500",
})

const $pillTextBooked: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.palette.neutral400,
  textDecorationLine: "line-through",
})
