import { memo } from "react"
import { TextStyle, View, ViewStyle } from "react-native"
import { Ionicons } from "@expo/vector-icons"

import { Text } from "@/components/Text"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"

interface EmptyStateProps {
  testID?: string
  headingTx?: string
  contentTx?: string
  icon?: keyof typeof Ionicons.glyphMap
}

export const EmptyState = memo(function EmptyState({
  testID = "empty-state",
  headingTx,
  contentTx,
  icon = "calendar-outline",
}: EmptyStateProps) {
  const { themed, theme } = useAppTheme()

  return (
    <View style={themed($container)} testID={testID}>
      <Ionicons
        name={icon}
        size={48}
        color={theme.colors.textDim}
        style={themed($icon)}
        testID={`${testID}-icon`}
      />
      {headingTx && (
        <Text
          tx={headingTx as any}
          preset="subheading"
          style={themed($heading)}
          testID={`${testID}-heading`}
        />
      )}
      {contentTx && (
        <Text tx={contentTx as any} style={themed($content)} testID={`${testID}-content`} />
      )}
    </View>
  )
})

const $container: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  alignItems: "center",
  paddingVertical: spacing.xxl,
  paddingHorizontal: spacing.lg,
})

const $icon: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  marginBottom: spacing.md,
})

const $heading: ThemedStyle<TextStyle> = ({ spacing }) => ({
  textAlign: "center",
  marginBottom: spacing.xs,
})

const $content: ThemedStyle<TextStyle> = ({ colors }) => ({
  textAlign: "center",
  color: colors.textDim,
})
