import { useEffect, useRef } from "react"
import { Animated } from "react-native"

interface UseListAnimationOptions {
  itemCount: number
  staggerDelay?: number
  duration?: number
}

export function useListAnimation({
  itemCount,
  staggerDelay = 60,
  duration = 350,
}: UseListAnimationOptions) {
  const headerOpacity = useRef(new Animated.Value(0)).current
  const headerTranslateY = useRef(new Animated.Value(12)).current
  const itemAnimations = useRef<Animated.Value[]>([]).current

  while (itemAnimations.length < itemCount) {
    itemAnimations.push(new Animated.Value(0))
  }

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: duration * 0.8,
        useNativeDriver: true,
      }),
      Animated.timing(headerTranslateY, {
        toValue: 0,
        duration: duration * 0.8,
        useNativeDriver: true,
      }),
    ]).start()

    const staggerAnims = itemAnimations.slice(0, itemCount).map((anim, i) =>
      Animated.timing(anim, {
        toValue: 1,
        duration,
        delay: i * staggerDelay,
        useNativeDriver: true,
      }),
    )

    Animated.stagger(staggerDelay, staggerAnims).start()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refs are stable; config only read on mount
  }, [itemCount])

  const getItemStyle = (index: number) => {
    const anim = itemAnimations[index]
    if (!anim) return {}
    return {
      opacity: anim,
      transform: [
        {
          translateY: anim.interpolate({
            inputRange: [0, 1],
            outputRange: [16, 0],
          }),
        },
      ],
    }
  }

  const headerStyle = {
    opacity: headerOpacity,
    transform: [{ translateY: headerTranslateY }],
  }

  return { headerStyle, getItemStyle }
}
