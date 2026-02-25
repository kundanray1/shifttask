import { useCallback, useEffect, useRef, useState } from "react"
import { Animated, Pressable, TextStyle, View, ViewStyle } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import i18n from "i18next"
import { useTranslation } from "react-i18next"

import { IconButton } from "@/components/base/IconButton"
import { Text } from "@/components/Text"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"
import { useSafeAreaInsetsStyle } from "@/utils/useSafeAreaInsetsStyle"

const LANGUAGES = [
  { code: "en", label: "EN", name: "English" },
  { code: "ne", label: "NE", name: "नेपाली" },
  { code: "hi", label: "HI", name: "हिन्दी" },
  { code: "es", label: "ES", name: "Español" },
] as const

const ICON_SIZE = 18

function currentLangCode(): string {
  const tag = i18n.language ?? "en"
  return tag.split("-")[0]
}

export function HomeHeader() {
  const { themed, theme, themeContext, setThemeContextOverride } = useAppTheme()
  const $safeArea = useSafeAreaInsetsStyle(["top"])
  useTranslation()

  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.timing(dropdownAnim, {
      toValue: dropdownOpen ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start()
  }, [dropdownOpen, dropdownAnim])

  const handleToggleDropdown = useCallback(() => {
    setDropdownOpen((prev) => !prev)
  }, [])

  const handleSelectLanguage = useCallback((code: string) => {
    i18n.changeLanguage(code)
    setDropdownOpen(false)
  }, [])

  const handleThemeToggle = useCallback(() => {
    setThemeContextOverride(themeContext === "dark" ? "light" : "dark")
  }, [themeContext, setThemeContextOverride])

  const activeLang = LANGUAGES.find((l) => l.code === currentLangCode()) ?? LANGUAGES[0]

  const dropdownHeight = dropdownAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, LANGUAGES.length * 40],
  })

  const dropdownOpacity = dropdownAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0.8, 1],
  })

  return (
    <View style={[themed($container), $safeArea]} testID="home-header">
      <View style={themed($row)}>
        <View style={themed($titleColumn)}>
          <Text
            testID="home-header-title"
            tx="doctorsListScreen:title"
            preset="heading"
            style={themed($title)}
            accessibilityRole="header"
          />
          <Text
            testID="home-header-subtitle"
            tx="doctorsListScreen:subtitle"
            size="sm"
            style={themed($subtitle)}
          />
        </View>

        <View style={themed($actions)}>
          <View>
            <IconButton
              testID="lang-toggle"
              onPress={handleToggleDropdown}
              active={dropdownOpen}
              accessibilityLabel={`Change language, current ${activeLang.name}`}
              accessibilityHint="Opens language selection"
            >
              <Ionicons
                name="language-outline"
                size={ICON_SIZE}
                color={theme.colors.text}
                testID="lang-icon"
              />
            </IconButton>

            <Animated.View
              style={[themed($dropdown), { height: dropdownHeight, opacity: dropdownOpacity }]}
              testID="lang-dropdown"
              pointerEvents={dropdownOpen ? "auto" : "none"}
            >
              {LANGUAGES.map((lang) => {
                const isActive = lang.code === activeLang.code
                return (
                  <Pressable
                    key={lang.code}
                    testID={`lang-option-${lang.code}`}
                    onPress={() => handleSelectLanguage(lang.code)}
                    style={({ pressed }) => [
                      themed($dropdownItem),
                      isActive && themed($dropdownItemActive),
                      pressed && themed($dropdownItemPressed),
                    ]}
                    accessibilityRole="menuitem"
                    accessibilityLabel={lang.name}
                    accessibilityState={{ selected: isActive }}
                  >
                    {isActive && (
                      <Ionicons
                        name="checkmark"
                        size={14}
                        color={theme.colors.tint}
                        testID={`lang-check-${lang.code}`}
                      />
                    )}
                    <Text text={lang.label} style={themed($dropdownItemLabel)} />
                    <Text
                      text={lang.name}
                      style={[
                        themed($dropdownItemName),
                        isActive && themed($dropdownItemNameActive),
                      ]}
                    />
                  </Pressable>
                )
              })}
            </Animated.View>
          </View>

          <IconButton
            testID="theme-toggle"
            onPress={handleThemeToggle}
            accessibilityLabel={`Toggle theme, current ${themeContext}`}
            accessibilityHint="Switches between light and dark mode"
          >
            <Ionicons
              name={themeContext === "dark" ? "sunny-outline" : "moon-outline"}
              size={ICON_SIZE}
              color={theme.colors.text}
              testID="theme-icon"
            />
          </IconButton>
        </View>
      </View>

      {dropdownOpen && (
        <Pressable
          testID="lang-backdrop"
          style={$backdrop}
          onPress={() => setDropdownOpen(false)}
          accessibilityLabel="Close language menu"
        />
      )}
    </View>
  )
}

const $container: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  backgroundColor: colors.palette.neutral100,
  paddingHorizontal: spacing.lg,
  paddingBottom: spacing.md,
  borderBottomWidth: 0.5,
  borderBottomColor: colors.separator,
  zIndex: 10,
})

const $row: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "flex-start",
  justifyContent: "space-between",
  paddingTop: spacing.sm,
})

const $titleColumn: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
})

const $title: ThemedStyle<TextStyle> = ({ spacing }) => ({
  marginBottom: spacing.xxs,
})

const $subtitle: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
})

const $actions: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "flex-start",
  gap: spacing.xs,
  // paddingBottom: spacing.xxs,
})

const $dropdown: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  position: "absolute",
  top: "100%",
  right: 0,
  marginTop: spacing.xxs,
  backgroundColor: colors.palette.neutral100,
  borderRadius: spacing.sm,
  borderWidth: 0.5,
  borderColor: colors.separator,
  overflow: "hidden",
  minWidth: 140,
  shadowColor: colors.palette.neutral900,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.12,
  shadowRadius: 8,
  elevation: 6,
  zIndex: 20,
})

const $dropdownItem: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  paddingVertical: spacing.xs,
  paddingHorizontal: spacing.sm,
  gap: spacing.xxs,
})

const $dropdownItemActive: ThemedStyle<ViewStyle> = ({ colors }) => ({
  backgroundColor: colors.palette.neutral200,
})

const $dropdownItemPressed: ThemedStyle<ViewStyle> = ({ colors }) => ({
  backgroundColor: colors.palette.neutral300,
})

const $dropdownItemLabel: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.textDim,
  fontSize: 12,
  fontWeight: "700",
  width: 24,
})

const $dropdownItemName: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.text,
  fontSize: 14,
  fontWeight: "400",
})

const $dropdownItemNameActive: ThemedStyle<TextStyle> = ({ colors }) => ({
  color: colors.tint,
  fontWeight: "600",
})

const $backdrop: ViewStyle = {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: -500,
}
