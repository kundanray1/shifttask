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

  it("renders title and subtitle", () => {
    const { getByTestId } = renderHeader()
    expect(getByTestId("home-header")).toBeTruthy()
    expect(getByTestId("home-header-title")).toBeTruthy()
    expect(getByTestId("home-header-subtitle")).toBeTruthy()
  })

  it("renders language and theme toggles with icons", () => {
    const { getByTestId } = renderHeader()
    expect(getByTestId("lang-toggle")).toBeTruthy()
    expect(getByTestId("theme-toggle")).toBeTruthy()
    expect(getByTestId("lang-icon")).toBeTruthy()
    expect(getByTestId("theme-icon")).toBeTruthy()
  })

  it("language toggle has correct accessibility props", () => {
    const { getByTestId } = renderHeader()
    const langBtn = getByTestId("lang-toggle")
    expect(langBtn.props.accessibilityRole).toBe("button")
    expect(langBtn.props.accessibilityLabel).toMatch(/Change language/)
  })

  it("theme toggle has correct accessibility props", () => {
    const { getByTestId } = renderHeader()
    const themeBtn = getByTestId("theme-toggle")
    expect(themeBtn.props.accessibilityRole).toBe("button")
    expect(themeBtn.props.accessibilityLabel).toMatch(/Toggle theme/)
  })

  it("opens dropdown when language pill is tapped", () => {
    const { getByTestId } = renderHeader()
    fireEvent.press(getByTestId("lang-toggle"))
    expect(getByTestId("lang-dropdown")).toBeTruthy()
    expect(getByTestId("lang-option-en")).toBeTruthy()
    expect(getByTestId("lang-option-hi")).toBeTruthy()
    expect(getByTestId("lang-option-es")).toBeTruthy()
  })

  it("shows checkmark icon next to active language in dropdown", () => {
    const { getByTestId } = renderHeader()
    fireEvent.press(getByTestId("lang-toggle"))
    expect(getByTestId("lang-check-en")).toBeTruthy()
  })

  it("shows backdrop when dropdown is open", () => {
    const { getByTestId, queryByTestId } = renderHeader()
    expect(queryByTestId("lang-backdrop")).toBeNull()
    fireEvent.press(getByTestId("lang-toggle"))
    expect(getByTestId("lang-backdrop")).toBeTruthy()
  })

  it("calls changeLanguage and closes dropdown on option tap", () => {
    const { getByTestId, queryByTestId } = renderHeader()
    fireEvent.press(getByTestId("lang-toggle"))
    fireEvent.press(getByTestId("lang-option-hi"))
    expect(i18n.changeLanguage).toHaveBeenCalledWith("hi")
    expect(queryByTestId("lang-backdrop")).toBeNull()
  })

  it("closes dropdown when backdrop is tapped", () => {
    const { getByTestId, queryByTestId } = renderHeader()
    fireEvent.press(getByTestId("lang-toggle"))
    expect(getByTestId("lang-backdrop")).toBeTruthy()
    fireEvent.press(getByTestId("lang-backdrop"))
    expect(queryByTestId("lang-backdrop")).toBeNull()
  })

  it("dropdown options have menuitem role and selected state", () => {
    const { getByTestId } = renderHeader()
    fireEvent.press(getByTestId("lang-toggle"))
    const enOption = getByTestId("lang-option-en")
    expect(enOption.props.accessibilityRole).toBe("menuitem")
    expect(enOption.props.accessibilityState).toEqual({ selected: true })
    const hiOption = getByTestId("lang-option-hi")
    expect(hiOption.props.accessibilityState).toEqual({ selected: false })
  })

  it("theme toggle can be pressed without error", () => {
    const { getByTestId } = renderHeader()
    expect(() => fireEvent.press(getByTestId("theme-toggle"))).not.toThrow()
  })
})
