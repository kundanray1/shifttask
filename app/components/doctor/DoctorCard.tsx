import { memo } from "react"
import { Animated, Pressable, TextStyle, View, ViewStyle } from "react-native"
import { Ionicons } from "@expo/vector-icons"

import { Text } from "@/components/Text"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"
import type { Doctor } from "@/types"

const AVATAR_COLORS = [
  "#A8D8EA",
  "#AA96DA",
  "#FCBAD3",
  "#FFFFD2",
  "#B5EAD7",
  "#C7CEEA",
  "#E2F0CB",
  "#FFDAC1",
  "#F0E6EF",
  "#D4E09B",
  "#CBF3F0",
  "#FFE5D9",
] as const

function avatarColorForName(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

interface DoctorCardProps {
  doctor: Doctor
  onPress: (doctor: Doctor) => void
  animatedStyle?: object
}

export const DoctorCard = memo(function DoctorCard({
  doctor,
  onPress,
  animatedStyle,
}: DoctorCardProps) {
  const { themed, theme } = useAppTheme()
  const avatarBg = avatarColorForName(doctor.name)

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        testID={`doctor-card-${doctor.id}`}
        style={({ pressed }) => [themed($card), pressed && themed($cardPressed)]}
        onPress={() => onPress(doctor)}
        accessibilityRole="button"
        accessibilityLabel={`View availability for ${doctor.name}`}
        accessibilityHint="Opens doctor detail screen"
      >
        <View style={themed($row)}>
          <View style={[themed($avatar), { backgroundColor: avatarBg }]}>
            <Text text={doctor.name.charAt(0).toUpperCase()} style={themed($avatarLetter)} />
          </View>
          <View style={themed($textColumn)}>
            <Text text={doctor.name} preset="bold" style={themed($nameText)} />
            <Text tx="doctorsListScreen:doctorCard" size="xs" style={themed($subtitleText)} />
          </View>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={theme.colors.textDim}
            testID={`doctor-card-chevron-${doctor.id}`}
            accessibilityElementsHidden
          />
        </View>
      </Pressable>
    </Animated.View>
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
  gap: spacing.md,
})

const $avatar: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  width: spacing.xxl,
  height: spacing.xxl,
  borderRadius: spacing.xxl / 2,
  justifyContent: "center",
  alignItems: "center",
})

const $avatarLetter: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.palette.neutral700,
  fontSize: 18,
  fontWeight: "600",
})

const $textColumn: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
})

const $nameText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.text,
})

const $subtitleText: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
  marginTop: 2,
})
