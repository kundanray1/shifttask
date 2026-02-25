import { render, fireEvent } from "@testing-library/react-native"
import i18n from "i18next"
import { SafeAreaProvider } from "react-native-safe-area-context"

import { ThemeProvider } from "@/theme/context"

import { HomeHeader } from "./HomeHeader"

const insets = {
  frame: { x: 0, y: 0, width: 0, height: 0 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
}

function renderHeader() {
  return render(
    <SafeAreaProvider initialMetrics={insets}>
      <ThemeProvider>
        <HomeHeader />
      </ThemeProvider>
    </SafeAreaProvider>,
  )
}

describe("HomeHeader", () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("closes dropdown when backdrop is tapped", () => {
    const { getByTestId, queryByTestId } = renderHeader()
    fireEvent.press(getByTestId("lang-toggle"))
    expect(getByTestId("lang-backdrop")).toBeTruthy()
    fireEvent.press(getByTestId("lang-backdrop"))
    expect(queryByTestId("lang-backdrop")).toBeNull()
  })

  it("calls changeLanguage and closes dropdown on option tap", () => {
    const { getByTestId, queryByTestId } = renderHeader()
    fireEvent.press(getByTestId("lang-toggle"))
    fireEvent.press(getByTestId("lang-option-hi"))
    expect(i18n.changeLanguage).toHaveBeenCalledWith("hi")
    expect(queryByTestId("lang-backdrop")).toBeNull()
  })
})
