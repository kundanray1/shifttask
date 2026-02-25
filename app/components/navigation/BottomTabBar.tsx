import { memo } from "react"
import { Animated, Pressable, TextStyle, View, ViewStyle } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { Text } from "@/components/Text"
import { useTabAnimation } from "@/hooks/useTabAnimation"
import { translate } from "@/i18n/translate"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"

interface TabConfig {
  icon: keyof typeof Ionicons.glyphMap
  activeIcon: keyof typeof Ionicons.glyphMap
  labelTx: string
}

const TAB_CONFIG: Record<string, TabConfig> = {
  DoctorsTab: {
    icon: "medkit-outline",
    activeIcon: "medkit",
    labelTx: "tabs:doctors",
  },
  BookingsTab: {
    icon: "calendar-outline",
    activeIcon: "calendar",
    labelTx: "tabs:bookings",
  },
}

const ICON_SIZE = 22

const TabItem = memo(function TabItem({
  routeName,
  active,
  onPress,
  onLongPress,
}: {
  routeName: string
  active: boolean
  onPress: () => void
  onLongPress: () => void
}) {
  const { themed, theme } = useAppTheme()
  const config = TAB_CONFIG[routeName]
  const { labelOpacity, labelMaxWidth } = useTabAnimation({ active })

  if (!config) return null

  const iconName = active ? config.activeIcon : config.icon
  const iconColor = active ? theme.colors.palette.neutral100 : theme.colors.textDim

  return (
    <Pressable
      testID={`tab-${routeName}`}
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [
        themed($tab),
        active && themed($tabActive),
        pressed && themed($tabPressed),
      ]}
      accessibilityRole="tab"
      accessibilityLabel={translate(config.labelTx as any)}
      accessibilityState={{ selected: active }}
    >
      <Ionicons
        name={iconName}
        size={ICON_SIZE}
        color={iconColor}
        testID={`tab-icon-${routeName}`}
      />
      <Animated.View
        style={[themed($labelWrap), { opacity: labelOpacity, maxWidth: labelMaxWidth }]}
        testID={`tab-label-container-${routeName}`}
      >
        <Text
          text={translate(config.labelTx as any)}
          style={themed($tabLabel)}
          numberOfLines={1}
          testID={`tab-label-${routeName}`}
        />
      </Animated.View>
    </Pressable>
  )
})

export function BottomTabBar({ state, navigation }: BottomTabBarProps) {
  const { themed } = useAppTheme()
  const insets = useSafeAreaInsets()

  return (
    <View
      style={[themed($barOuter), { paddingBottom: Math.max(insets.bottom, 12) }]}
      testID="bottom-tab-bar"
    >
      <View style={themed($barInner)}>
        {state.routes.map((route, index) => {
          const active = state.index === index

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            })
            if (!active && !event.defaultPrevented) {
              navigation.navigate(route.name)
            }
          }

          const onLongPress = () => {
            navigation.emit({ type: "tabLongPress", target: route.key })
          }

          return (
            <TabItem
              key={route.key}
              routeName={route.name}
              active={active}
              onPress={onPress}
              onLongPress={onLongPress}
            />
          )
        })}
      </View>
    </View>
  )
}

const $labelWrap: ThemedStyle<ViewStyle> = () => ({
  overflow: "hidden",
})

const $barOuter: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  backgroundColor: colors.background,
  paddingTop: spacing.sm,
  paddingHorizontal: spacing.md,
  borderTopWidth: 0,
})

const $barInner: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  flexDirection: "row",
  justifyContent: "center",
  alignItems: "center",
  gap: spacing.sm,
  backgroundColor: colors.palette.neutral100,
  borderRadius: 32,
  paddingVertical: spacing.sm,
  paddingHorizontal: spacing.md,
  shadowColor: colors.palette.neutral900,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.1,
  shadowRadius: 16,
  elevation: 6,
  alignSelf: "center",
})

const $tab: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.xs,
  paddingVertical: spacing.sm,
  paddingHorizontal: spacing.md,
  borderRadius: 24,
})

const $tabActive: ThemedStyle<ViewStyle> = ({ colors }) => ({
  backgroundColor: colors.tint,
})

const $tabPressed: ThemedStyle<ViewStyle> = () => ({
  opacity: 0.8,
})

const $tabLabel: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.palette.neutral100,
  fontSize: 15,
  fontWeight: "600",
})
