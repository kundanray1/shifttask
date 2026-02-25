import type { ReactNode } from "react"
import { TextStyle, View, ViewStyle } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { IconButton } from "@/components/base/IconButton"
import { Text } from "@/components/Text"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"

interface ScreenHeaderProps {
  title?: string
  titleTx?: string
  showBack?: boolean
  rightContent?: ReactNode
}

export function ScreenHeader({
  title,
  titleTx,
  showBack = false,
  rightContent,
}: ScreenHeaderProps) {
  const { themed, theme } = useAppTheme()
  const navigation = useNavigation()
  const insets = useSafeAreaInsets()

  return (
    <View style={[themed($container), { paddingTop: insets.top }]} testID="screen-header">
      <View style={themed($row)}>
        <View style={themed($leftSlot)}>
          {showBack && (
            <IconButton
              testID="header-back-btn"
              onPress={() => navigation.goBack()}
              accessibilityLabel="Go back"
              accessibilityHint="Navigate to the previous screen"
            >
              <Ionicons
                name="chevron-back"
                size={20}
                color={theme.colors.text}
                testID="header-back-icon"
              />
            </IconButton>
          )}
        </View>

        <View style={themed($centerSlot)}>
          {titleTx ? (
            <Text tx={titleTx as any} preset="bold" style={themed($title)} numberOfLines={1} />
          ) : title ? (
            <Text text={title} preset="bold" style={themed($title)} numberOfLines={1} />
          ) : null}
        </View>

        <View style={themed($rightSlot)}>{rightContent}</View>
      </View>
    </View>
  )
}

const $container: ThemedStyle<ViewStyle> = ({ colors }) => ({
  backgroundColor: colors.palette.neutral100,
  // borderBottomWidth: 0.5,
  borderBottomColor: colors.separator,
})

const $row: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  paddingHorizontal: spacing.sm,
  paddingVertical: spacing.xs,
  minHeight: 44,
})

const $leftSlot: ThemedStyle<ViewStyle> = () => ({
  width: 44,
  alignItems: "flex-start",
})

const $centerSlot: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
  alignItems: "center",
})

const $rightSlot: ThemedStyle<ViewStyle> = () => ({
  width: 44,
  alignItems: "flex-end",
})

const $title: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.text,
  fontSize: 20,
})
