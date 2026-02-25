import { memo } from "react"
import { Pressable, ViewStyle } from "react-native"
import { Ionicons } from "@expo/vector-icons"

import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"

const ICON_SIZE = 22
const HIT_SLOP = 8

interface HeaderTickActionProps {
  enabled: boolean
  onPress: () => void
  testID?: string
}

export const HeaderTickAction = memo(function HeaderTickAction({
  enabled,
  onPress,
  testID = "header-tick-btn",
}: HeaderTickActionProps) {
  const { themed, theme } = useAppTheme()

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={!enabled}
      hitSlop={HIT_SLOP}
      style={({ pressed }) => [
        themed($container),
        enabled && themed($containerEnabled),
        pressed && enabled && themed($containerPressed),
      ]}
      accessibilityRole="button"
      accessibilityLabel={enabled ? "Confirm selection" : "Select a time slot first"}
      accessibilityState={{ disabled: !enabled }}
    >
      <Ionicons
        name="checkmark"
        size={ICON_SIZE}
        color={enabled ? theme.colors.palette.neutral100 : theme.colors.textDim}
        testID="header-tick-icon"
      />
    </Pressable>
  )
})

const $container: ThemedStyle<ViewStyle> = ({ colors }) => ({
  width: 32,
  height: 32,
  borderRadius: 16,
  backgroundColor: colors.palette.neutral300,
  justifyContent: "center",
  alignItems: "center",
})

const $containerEnabled: ThemedStyle<ViewStyle> = ({ colors }) => ({
  backgroundColor: colors.tint,
})

const $containerPressed: ThemedStyle<ViewStyle> = () => ({
  opacity: 0.8,
})
