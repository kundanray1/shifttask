// we always make sure 'react-native' gets included first
// eslint-disable-next-line no-restricted-imports
import * as ReactNative from "react-native"

import mockFile from "./mockFile"

// libraries to mock
jest.doMock("react-native", () => {
  // Extend ReactNative
  return Object.setPrototypeOf(
    {
      Image: {
        ...ReactNative.Image,
        resolveAssetSource: jest.fn((_source) => mockFile), // eslint-disable-line @typescript-eslint/no-unused-vars
        getSize: jest.fn(
          (
            uri: string, // eslint-disable-line @typescript-eslint/no-unused-vars
            success: (width: number, height: number) => void,
            failure?: (_error: any) => void, // eslint-disable-line @typescript-eslint/no-unused-vars
          ) => success(100, 100),
        ),
      },
    },
    ReactNative,
  )
})

jest.mock("react-native-keyboard-controller", () => ({
  KeyboardAwareScrollView: ({ children }: any) => children,
  KeyboardProvider: ({ children }: any) => children,
  useKeyboardHandler: jest.fn(),
  useReanimatedKeyboardAnimation: () => ({ height: { value: 0 }, progress: { value: 0 } }),
}))

jest.mock("react-native-edge-to-edge", () => ({
  SystemBars: () => null,
}))

jest.mock("@expo/vector-icons", () => {
  const React = require("react") // eslint-disable-line @typescript-eslint/no-require-imports
  const { Text } = require("react-native") // eslint-disable-line @typescript-eslint/no-require-imports
  const MockIcon = (props: any) => React.createElement(Text, { testID: props.testID }, props.name)
  return {
    Ionicons: MockIcon,
    MaterialIcons: MockIcon,
    FontAwesome: MockIcon,
  }
})

jest.mock("react-native-calendars", () => {
  const React = require("react") // eslint-disable-line @typescript-eslint/no-require-imports
  const { View, Pressable, Text } = require("react-native") // eslint-disable-line @typescript-eslint/no-require-imports
  const Calendar = (props: any) => {
    const markedJson = JSON.stringify(props.markedDates ?? {})
    return React.createElement(
      View,
      { testID: props.testID || "calendar-widget" },
      React.createElement(
        Pressable,
        {
          testID: "calendar-day-press",
          onPress: () => props.onDayPress?.({ dateString: "2025-01-06" }),
        },
        React.createElement(Text, null, "MockCalendar"),
      ),
      React.createElement(
        Pressable,
        {
          testID: "calendar-month-change",
          onPress: () => props.onMonthChange?.({ year: 2025, month: 2, dateString: "2025-02-01" }),
        },
        React.createElement(Text, null, "NextMonth"),
      ),
      React.createElement(Text, { testID: "calendar-marked-dates" }, markedJson),
    )
  }
  return { Calendar }
})

jest.mock("i18next", () => ({
  __esModule: true,
  default: {
    language: "en",
    isInitialized: true,
    changeLanguage: jest.fn(),
    t: (key: string, _params?: Record<string, string>) => key,
    use: jest.fn().mockReturnThis(),
    init: jest.fn(),
  },
}))

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en", changeLanguage: jest.fn() },
  }),
  initReactI18next: { type: "3rdParty", init: jest.fn() },
}))

jest.mock("expo-localization", () => ({
  ...jest.requireActual("expo-localization"),
  getLocales: () => [{ languageTag: "en-US", textDirection: "ltr" }],
}))

jest.mock("../app/i18n/index.ts", () => ({
  isRTL: false,
  initI18n: jest.fn(),
}))

jest.mock("@react-native-community/netinfo", () => ({
  addEventListener: jest.fn(() => jest.fn()),
  fetch: jest.fn().mockResolvedValue({
    isConnected: true,
    isInternetReachable: true,
  }),
}))

// Global fetch mock for pingApi fallback — tests that need specific behaviour override this
if (typeof globalThis.fetch === "undefined") {
  ;(globalThis as any).fetch = jest.fn().mockResolvedValue({ ok: true })
}

declare const tron // eslint-disable-line @typescript-eslint/no-unused-vars

declare global {
  let __TEST__: boolean
}
