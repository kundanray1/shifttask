import { memo } from "react"
import { ActivityIndicator, View, ViewStyle } from "react-native"

import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"

interface LoadingStateProps {
  testID?: string
}

export const LoadingState = memo(function LoadingState({
  testID = "loading-state",
}: LoadingStateProps) {
  const { themed, theme } = useAppTheme()

  return (
    <View style={themed($container)} testID={testID}>
      <ActivityIndicator
        size="large"
        color={theme.colors.tint}
        accessibilityLabel="Loading"
        testID={`${testID}-indicator`}
      />
    </View>
  )
})

const $container: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
  justifyContent: "center",
  alignItems: "center",
})
