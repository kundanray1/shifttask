import { render, fireEvent } from "@testing-library/react-native"
import { SafeAreaProvider } from "react-native-safe-area-context"

import { ThemeProvider } from "@/theme/context"

import { HeaderTickAction } from "./HeaderTickAction"

const insets = {
  frame: { x: 0, y: 0, width: 0, height: 0 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
}

function Wrapper({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaProvider initialMetrics={insets}>
      <ThemeProvider>{children}</ThemeProvider>
    </SafeAreaProvider>
  )
}

describe("HeaderTickAction", () => {
  it("does not call onPress when disabled", () => {
    const onPress = jest.fn()
    const { getByTestId } = render(<HeaderTickAction enabled={false} onPress={onPress} />, {
      wrapper: Wrapper,
    })
    fireEvent.press(getByTestId("header-tick-btn"))
    expect(onPress).not.toHaveBeenCalled()
  })

  it("reports disabled accessibility state when not enabled", () => {
    const { getByTestId } = render(<HeaderTickAction enabled={false} onPress={jest.fn()} />, {
      wrapper: Wrapper,
    })
    expect(getByTestId("header-tick-btn").props.accessibilityState).toEqual({ disabled: true })
  })
})
