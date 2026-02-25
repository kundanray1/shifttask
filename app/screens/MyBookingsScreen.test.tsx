import { Alert } from "react-native"
import { NavigationContainer } from "@react-navigation/native"
import { configureStore } from "@reduxjs/toolkit"
import { render, fireEvent } from "@testing-library/react-native"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { Provider as ReduxProvider } from "react-redux"

import bookingsReducer from "@/store/bookingsSlice"
import selectionReducer from "@/store/selectionSlice"
import { ThemeProvider } from "@/theme/context"
import type { Booking, SlotKey } from "@/types"

import { MyBookingsScreen } from "./MyBookingsScreen"

let mockIsConnected = true
jest.mock("@/hooks/useNetworkStatus", () => ({
  useNetworkStatus: () => ({ isConnected: mockIsConnected }),
}))

function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: "Dr. Test|2025-01-06|09:00",
    slotKey: "Dr. Test|2025-01-06|09:00" as SlotKey,
    doctorId: "Dr. Test",
    date: "2025-01-06",
    start: "09:00",
    status: "confirmed",
    createdAt: new Date().toISOString(),
    ...overrides,
  }
}

function createStore(bookings: Record<string, Booking> = {}) {
  return configureStore({
    reducer: { selection: selectionReducer, bookings: bookingsReducer },
    preloadedState: {
      bookings: { bySlotKey: bookings },
    },
  })
}

function createWrapper(store: ReturnType<typeof createStore>) {
  const insets = {
    frame: { x: 0, y: 0, width: 0, height: 0 },
    insets: { top: 0, left: 0, right: 0, bottom: 0 },
  }
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <ReduxProvider store={store}>
        <SafeAreaProvider initialMetrics={insets}>
          <ThemeProvider>
            <NavigationContainer>{children}</NavigationContainer>
          </ThemeProvider>
        </SafeAreaProvider>
      </ReduxProvider>
    )
  }
}

const mockNavigation = { navigate: jest.fn(), goBack: jest.fn() } as any
const mockRoute = {
  key: "MyBookings",
  name: "MyBookings" as const,
  params: undefined,
}

describe("MyBookingsScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockIsConnected = true
  })

  it("shows empty state when no bookings exist", () => {
    const store = createStore()
    const { getByTestId } = render(
      <MyBookingsScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper(store) },
    )
    expect(getByTestId("no-bookings")).toBeTruthy()
  })

  it("hides cancel button for already-canceled bookings", () => {
    const canceled = makeBooking({ status: "canceled" })
    const store = createStore({ [canceled.slotKey]: canceled })
    const { queryByTestId, getByTestId } = render(
      <MyBookingsScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper(store) },
    )
    expect(getByTestId(`booking-card-${canceled.slotKey}`)).toBeTruthy()
    expect(queryByTestId(`cancel-btn-${canceled.slotKey}`)).toBeNull()
  })

  it("cancels booking when confirming the Alert", () => {
    jest.spyOn(Alert, "alert").mockImplementation((_title, _msg, buttons) => {
      const destructiveBtn = buttons?.find((b: any) => b.style === "destructive")
      destructiveBtn?.onPress?.()
    })
    const booking = makeBooking()
    const store = createStore({ [booking.slotKey]: booking })
    const { getByTestId } = render(
      <MyBookingsScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper(store) },
    )
    fireEvent.press(getByTestId(`cancel-btn-${booking.slotKey}`))
    expect(store.getState().bookings.bySlotKey[booking.slotKey].status).toBe("canceled")
  })

  it("displays booking created-at timestamp", () => {
    const booking = makeBooking()
    const store = createStore({ [booking.slotKey]: booking })
    const { getByTestId } = render(
      <MyBookingsScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper(store) },
    )
    expect(getByTestId(`booking-created-at-${booking.slotKey}`)).toBeTruthy()
  })

  it("shows offline banner when device is offline", () => {
    mockIsConnected = false
    const booking = makeBooking({ status: "pending" })
    const store = createStore({ [booking.slotKey]: booking })
    const { getByTestId } = render(
      <MyBookingsScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper(store) },
    )
    expect(getByTestId("offline-banner")).toBeTruthy()
  })

  it("shows pending sync banner when online with pending bookings", () => {
    mockIsConnected = true
    const booking = makeBooking({ status: "pending" })
    const store = createStore({ [booking.slotKey]: booking })
    const { getByTestId } = render(
      <MyBookingsScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper(store) },
    )
    expect(getByTestId("pending-sync-banner")).toBeTruthy()
  })

  it("shows error reason for failed bookings", () => {
    const failed = makeBooking({
      status: "failed",
      error: "Slot no longer available",
    } as any)
    const store = createStore({ [failed.slotKey]: failed })
    const { getByTestId } = render(
      <MyBookingsScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper(store) },
    )
    expect(getByTestId(`booking-error-${failed.slotKey}`)).toBeTruthy()
  })

  it("renders hourglass icon for pending booking", () => {
    const pending = makeBooking({ status: "pending" })
    const store = createStore({ [pending.slotKey]: pending })
    const { getByText } = render(
      <MyBookingsScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper(store) },
    )
    expect(getByText("hourglass-outline")).toBeTruthy()
  })

  it("renders checkmark icon for confirmed booking", () => {
    const confirmed = makeBooking({ status: "confirmed" })
    const store = createStore({ [confirmed.slotKey]: confirmed })
    const { getByText } = render(
      <MyBookingsScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper(store) },
    )
    expect(getByText("checkmark-circle")).toBeTruthy()
  })

  it("renders distinct icons for pending vs confirmed bookings", () => {
    const pending = makeBooking({
      id: "Dr. Test|2025-01-07|10:00",
      slotKey: "Dr. Test|2025-01-07|10:00" as SlotKey,
      date: "2025-01-07",
      start: "10:00",
      status: "pending",
    })
    const confirmed = makeBooking({ status: "confirmed" })
    const store = createStore({
      [pending.slotKey]: pending,
      [confirmed.slotKey]: confirmed,
    })
    const { getAllByText } = render(
      <MyBookingsScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper(store) },
    )
    expect(getAllByText("hourglass-outline").length).toBe(1)
    expect(getAllByText("checkmark-circle").length).toBe(1)
  })

  it("renders accessibility label on pending status badge", () => {
    const pending = makeBooking({ status: "pending" })
    const store = createStore({ [pending.slotKey]: pending })
    const { getByLabelText } = render(
      <MyBookingsScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper(store) },
    )
    expect(getByLabelText("Pending booking, waiting to sync")).toBeTruthy()
  })

  it("renders accessibility label on confirmed status badge", () => {
    const confirmed = makeBooking({ status: "confirmed" })
    const store = createStore({ [confirmed.slotKey]: confirmed })
    const { getByLabelText } = render(
      <MyBookingsScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper(store) },
    )
    expect(getByLabelText("Confirmed booking")).toBeTruthy()
  })
})
