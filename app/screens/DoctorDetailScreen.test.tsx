import { NavigationContainer } from "@react-navigation/native"
import { configureStore } from "@reduxjs/toolkit"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, waitFor, fireEvent } from "@testing-library/react-native"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { Provider as ReduxProvider } from "react-redux"

import { ShiftCareService } from "@/services/api/ShiftCare"
import bookingsReducer from "@/store/bookingsSlice"
import selectionReducer from "@/store/selectionSlice"
import { ThemeProvider } from "@/theme/context"

import { DoctorDetailScreen } from "./DoctorDetailScreen"

jest.mock("@/services/api/ShiftCare", () => ({
  ShiftCareService: {
    getDoctors: jest.fn(),
    getDoctorSchedule: jest.fn(),
  },
}))

let mockIsConnected = true
jest.mock("@/hooks/useNetworkStatus", () => ({
  useNetworkStatus: () => ({ isConnected: mockIsConnected }),
}))

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const store = configureStore({
    reducer: { selection: selectionReducer, bookings: bookingsReducer },
  })
  const insets = {
    frame: { x: 0, y: 0, width: 0, height: 0 },
    insets: { top: 0, left: 0, right: 0, bottom: 0 },
  }
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <ReduxProvider store={store}>
        <QueryClientProvider client={queryClient}>
          <SafeAreaProvider initialMetrics={insets}>
            <ThemeProvider>
              <NavigationContainer>{children}</NavigationContainer>
            </ThemeProvider>
          </SafeAreaProvider>
        </QueryClientProvider>
      </ReduxProvider>
    )
  }
}

const mockNavigation = { navigate: jest.fn(), goBack: jest.fn() } as any
const mockRoute = {
  key: "DoctorDetail",
  name: "DoctorDetail" as const,
  params: { doctorId: "Dr. Test" },
}

describe("DoctorDetailScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockIsConnected = true
  })

  it("shows error state with retry on fetch failure", async () => {
    ;(ShiftCareService.getDoctorSchedule as jest.Mock).mockRejectedValue(new Error("fail"))
    const { getByTestId } = render(
      <DoctorDetailScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper() },
    )
    await waitFor(() => {
      expect(getByTestId("schedule-error")).toBeTruthy()
    })
    const retryBtn = getByTestId("schedule-retry")
    expect(retryBtn.props.accessibilityRole).toBe("button")
  })

  it("shows no-availability when schedule is empty", async () => {
    ;(ShiftCareService.getDoctorSchedule as jest.Mock).mockResolvedValue({
      entries: [],
      timezone: "UTC",
    })
    const { getByTestId } = render(
      <DoctorDetailScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper() },
    )
    await waitFor(() => {
      expect(getByTestId("no-availability")).toBeTruthy()
    })
  })

  it("retry button press does not throw", async () => {
    ;(ShiftCareService.getDoctorSchedule as jest.Mock).mockRejectedValue(new Error("fail"))
    const { getByTestId } = render(
      <DoctorDetailScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper() },
    )
    await waitFor(() => {
      expect(getByTestId("schedule-retry")).toBeTruthy()
    })
    expect(() => fireEvent.press(getByTestId("schedule-retry"))).not.toThrow()
  })

  it("shows cached slots when offline after initial fetch", async () => {
    ;(ShiftCareService.getDoctorSchedule as jest.Mock).mockResolvedValue({
      entries: [{ day_of_week: "Monday", available_at: "9:00AM", available_until: "10:00AM" }],
      timezone: "UTC",
    })

    const Wrapper = createWrapper()
    const { getByTestId, queryByTestId, rerender } = render(
      <DoctorDetailScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: Wrapper },
    )

    await waitFor(() => {
      expect(getByTestId("detail-scroll")).toBeTruthy()
    })

    // Go offline
    mockIsConnected = false
    rerender(<DoctorDetailScreen navigation={mockNavigation} route={mockRoute} />)

    // Cached data should still show slots, not error
    expect(queryByTestId("schedule-error")).toBeNull()
    expect(getByTestId("detail-scroll")).toBeTruthy()
  })

  it("shows offline banner when offline with cached data", async () => {
    ;(ShiftCareService.getDoctorSchedule as jest.Mock).mockResolvedValue({
      entries: [{ day_of_week: "Monday", available_at: "9:00AM", available_until: "10:00AM" }],
      timezone: "UTC",
    })

    const Wrapper = createWrapper()
    const { getByTestId, rerender } = render(
      <DoctorDetailScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: Wrapper },
    )

    await waitFor(() => {
      expect(getByTestId("detail-scroll")).toBeTruthy()
    })

    mockIsConnected = false
    rerender(<DoctorDetailScreen navigation={mockNavigation} route={mockRoute} />)

    expect(getByTestId("detail-offline-banner")).toBeTruthy()
  })
})
