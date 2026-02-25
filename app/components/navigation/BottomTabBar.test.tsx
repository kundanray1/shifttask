import { render, fireEvent } from "@testing-library/react-native"
import { SafeAreaProvider } from "react-native-safe-area-context"

import { ThemeProvider } from "@/theme/context"

import { BottomTabBar } from "./BottomTabBar"

const insets = {
  frame: { x: 0, y: 0, width: 0, height: 0 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
}

function wrapper({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaProvider initialMetrics={insets}>
      <ThemeProvider>{children}</ThemeProvider>
    </SafeAreaProvider>
  )
}

function createMockProps(activeIndex = 0) {
  const routes = [
    { key: "DoctorsTab-key", name: "DoctorsTab", params: undefined },
    { key: "BookingsTab-key", name: "BookingsTab", params: undefined },
  ]
  return {
    state: {
      index: activeIndex,
      routes,
      key: "tab-state",
      type: "tab" as const,
      routeNames: ["DoctorsTab", "BookingsTab"],
      history: [{ type: "route" as const, key: routes[activeIndex].key }],
      stale: false as const,
      preloadedRouteKeys: [] as string[],
    },
    navigation: {
      emit: jest.fn(() => ({ defaultPrevented: false })),
      navigate: jest.fn(),
    } as any,
    descriptors: {} as any,
    insets: { top: 0, left: 0, right: 0, bottom: 0 },
  }
}

describe("BottomTabBar", () => {
  it("does not navigate when pressing already active tab", () => {
    const props = createMockProps(0)
    const { getByTestId } = render(<BottomTabBar {...props} />, { wrapper })
    fireEvent.press(getByTestId("tab-DoctorsTab"))
    expect(props.navigation.navigate).not.toHaveBeenCalled()
  })

  it("emits tabPress and navigates on inactive tab press", () => {
    const props = createMockProps(0)
    const { getByTestId } = render(<BottomTabBar {...props} />, { wrapper })
    fireEvent.press(getByTestId("tab-BookingsTab"))
    expect(props.navigation.emit).toHaveBeenCalledWith(
      expect.objectContaining({ type: "tabPress", target: "BookingsTab-key" }),
    )
    expect(props.navigation.navigate).toHaveBeenCalledWith("BookingsTab")
  })
})
