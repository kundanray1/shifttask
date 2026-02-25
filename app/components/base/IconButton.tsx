import type { ReactNode } from "react"
import { Pressable, ViewStyle } from "react-native"

import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"

const BUTTON_SIZE = 36

interface IconButtonProps {
  testID: string
  onPress: () => void
  active?: boolean
  accessibilityLabel: string
  accessibilityHint?: string
  children: ReactNode
}

export function IconButton({
  testID,
  onPress,
  active,
  accessibilityLabel,
  accessibilityHint,
  children,
}: IconButtonProps) {
  const { themed } = useAppTheme()

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [
        themed($button),
        active && themed($buttonActive),
        pressed && themed($buttonPressed),
      ]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
    >
      {children}
    </Pressable>
  )
}

const $button: ThemedStyle<ViewStyle> = ({ colors }) => ({
  width: BUTTON_SIZE,
  height: BUTTON_SIZE,
  borderRadius: BUTTON_SIZE / 2,
  backgroundColor: colors.palette.neutral200,
  justifyContent: "center",
  alignItems: "center",
})

const $buttonActive: ThemedStyle<ViewStyle> = ({ colors }) => ({
  backgroundColor: colors.palette.neutral300,
})

const $buttonPressed: ThemedStyle<ViewStyle> = ({ colors }) => ({
  backgroundColor: colors.palette.neutral300,
})
