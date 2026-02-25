import { useEffect, useRef } from "react"
import { Animated } from "react-native"

interface UseTabAnimationOptions {
  active: boolean
}

export function useTabAnimation({ active }: UseTabAnimationOptions) {
  const progress = useRef(new Animated.Value(active ? 1 : 0)).current

  useEffect(() => {
    Animated.spring(progress, {
      toValue: active ? 1 : 0,
      useNativeDriver: false,
      tension: 120,
      friction: 14,
    }).start()
  }, [active, progress])

  const labelOpacity = progress
  const labelMaxWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 100],
  })

  return { labelOpacity, labelMaxWidth, progress }
}
