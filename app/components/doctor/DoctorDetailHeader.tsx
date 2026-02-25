import { memo } from "react"
import { Animated, TextStyle, View, ViewStyle } from "react-native"
import { Ionicons } from "@expo/vector-icons"

import { Text } from "@/components/Text"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"

function avatarColorForName(name: string, avatarColors: readonly string[]): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return avatarColors[Math.abs(hash) % avatarColors.length]
}

interface DoctorDetailHeaderProps {
  name: string
  timezoneLabel?: string
  headerStyle?: object
}

export const DoctorDetailHeader = memo(function DoctorDetailHeader({
  name,
  timezoneLabel,
  headerStyle,
}: DoctorDetailHeaderProps) {
  const { themed, theme } = useAppTheme()
  const avatarBg = avatarColorForName(name, theme.colors.avatarColors)

  return (
    <Animated.View style={[themed($container), headerStyle]} testID="doctor-detail-header">
      <View style={[themed($avatar), { backgroundColor: avatarBg }]}>
        <Text text={name.charAt(0).toUpperCase()} style={themed($avatarLetter)} />
      </View>
      <Text
        text={name}
        preset="bold"
        size="xl"
        style={themed($nameText)}
        testID="doctor-detail-subtitle"
      />
      {timezoneLabel ? (
        <View style={themed($tzRow)} testID="doctor-timezone-label">
          <Ionicons name="globe-outline" size={14} color={theme.colors.textDim} />
          <Text text={timezoneLabel} style={themed($tzText)} />
        </View>
      ) : null}
    </Animated.View>
  )
})

const $container: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  alignItems: "center",
  backgroundColor: colors.palette.neutral100,
  paddingVertical: spacing.md,
  paddingHorizontal: spacing.lg,
})

const $avatar: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  width: spacing.xxxl,
  height: spacing.xxxl,
  borderRadius: spacing.xxxl / 2,
  justifyContent: "center",
  alignItems: "center",
  marginBottom: spacing.xs,
})

const $avatarLetter: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.palette.neutral700,
  fontSize: 28,
  fontWeight: "600",
})

const $nameText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
})

const $tzRow: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  gap: spacing.xxs,
  marginTop: spacing.xxs,
})

const $tzText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
  fontSize: 13,
})
