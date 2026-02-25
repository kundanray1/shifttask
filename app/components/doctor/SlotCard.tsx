import { memo } from "react"
import { Pressable, TextStyle, View, ViewStyle } from "react-native"
import { Ionicons } from "@expo/vector-icons"

import { Text } from "@/components/Text"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"
import type { Slot } from "@/types"
import { utcToLocalDisplay } from "@/utils/timezone"

interface SlotCardProps {
  slot: Slot
  onPress: (slot: Slot) => void
  animatedStyle?: object
}

export const SlotCard = memo(function SlotCard({ slot, onPress }: SlotCardProps) {
  const { themed, theme } = useAppTheme()
  const startDisplay = utcToLocalDisplay(slot.date, slot.start)
  const endDisplay = utcToLocalDisplay(slot.date, slot.end)

  return (
    <Pressable
      testID={`slot-${slot.start}`}
      onPress={() => onPress(slot)}
      style={({ pressed }) => [themed($card), pressed && themed($cardPressed)]}
      accessibilityRole="button"
      accessibilityLabel={`Book slot from ${startDisplay} to ${endDisplay}`}
      accessibilityHint="Opens booking confirmation"
    >
      <View style={themed($row)}>
        <Ionicons
          name="time-outline"
          size={20}
          color={theme.colors.tint}
          testID={`slot-icon-${slot.start}`}
        />
        <View style={themed($timeColumn)}>
          <Text text={`${startDisplay} – ${endDisplay}`} preset="bold" style={themed($timeText)} />
          <Text tx="doctorDetailScreen:bookSlot" size="xs" style={themed($bookLabel)} />
        </View>
        <Ionicons name="chevron-forward" size={18} color={theme.colors.textDim} />
      </View>
    </Pressable>
  )
})

const $card: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  backgroundColor: colors.palette.neutral100,
  borderRadius: spacing.sm,
  paddingVertical: spacing.md,
  paddingHorizontal: spacing.md,
  borderWidth: 0.5,
  borderColor: colors.separator,
})

const $cardPressed: ThemedStyle<ViewStyle> = ({ colors }) => ({
  backgroundColor: colors.palette.neutral200,
})

const $row: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.sm,
})

const $timeColumn: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
})

const $timeText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.text,
})

const $bookLabel: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.tint,
  marginTop: 2,
})
