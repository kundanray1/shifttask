import { Alert } from "react-native"
import { NavigationContainer } from "@react-navigation/native"
import { configureStore } from "@reduxjs/toolkit"
import { render, fireEvent } from "@testing-library/react-native"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { Provider as ReduxProvider } from "react-redux"

import bookingsReducer from "@/store/bookingsSlice"
import selectionReducer from "@/store/selectionSlice"
import { ThemeProvider } from "@/theme/context"
import type { SlotKey } from "@/types"

import { BookingConfirmationScreen } from "./BookingConfirmationScreen"

let mockIsConnected = true
jest.mock("@/hooks/useNetworkStatus", () => ({
  useNetworkStatus: () => ({ isConnected: mockIsConnected }),
}))

const SLOT = {
  doctorId: "Dr. Test",
  date: "2025-01-06",
  start: "09:00",
  end: "09:30",
}
const SLOT_KEY = `${SLOT.doctorId}|${SLOT.date}|${SLOT.start}` as SlotKey

function createStore(preloadedBookings: Record<string, any> = {}) {
  return configureStore({
    reducer: { selection: selectionReducer, bookings: bookingsReducer },
    preloadedState: {
      bookings: { bySlotKey: preloadedBookings },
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
  key: "BookingConfirmation",
  name: "BookingConfirmation" as const,
  params: { slot: SLOT },
}

function preloadedSlot() {
  return {
    [SLOT_KEY]: {
      id: SLOT_KEY,
      slotKey: SLOT_KEY,
      doctorId: SLOT.doctorId,
      date: SLOT.date,
      start: SLOT.start,
      status: "confirmed",
      createdAt: new Date().toISOString(),
    },
  }
}

describe("BookingConfirmationScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockIsConnected = true
  })

  it("disables confirm and shows warning when slot already booked", () => {
    const store = createStore(preloadedSlot())
    const { getByTestId } = render(
      <BookingConfirmationScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper(store) },
    )
    expect(getByTestId("already-booked-warning")).toBeTruthy()
    expect(getByTestId("confirm-booking-btn").props.accessibilityState.disabled).toBe(true)
  })

  it("does not navigate when pressing disabled confirm button", () => {
    const store = createStore(preloadedSlot())
    jest.spyOn(Alert, "alert")
    const { getByTestId } = render(
      <BookingConfirmationScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper(store) },
    )
    fireEvent.press(getByTestId("confirm-booking-btn"))
    expect(mockNavigation.navigate).not.toHaveBeenCalled()
  })

  it("stores createdAt timestamp on confirm", () => {
    const store = createStore()
    const { getByTestId } = render(
      <BookingConfirmationScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper(store) },
    )
    fireEvent.press(getByTestId("confirm-booking-btn"))
    const state = store.getState()
    expect(state.bookings.bySlotKey[SLOT_KEY]).toBeDefined()
    expect(typeof state.bookings.bySlotKey[SLOT_KEY].createdAt).toBe("string")
  })

  it("creates confirmed booking when online", () => {
    mockIsConnected = true
    const store = createStore()
    const { getByTestId } = render(
      <BookingConfirmationScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper(store) },
    )
    fireEvent.press(getByTestId("confirm-booking-btn"))
    expect(store.getState().bookings.bySlotKey[SLOT_KEY].status).toBe("confirmed")
  })

  it("creates pending booking when offline", () => {
    mockIsConnected = false
    const store = createStore()
    const { getByTestId } = render(
      <BookingConfirmationScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper(store) },
    )
    expect(getByTestId("offline-banner")).toBeTruthy()
    fireEvent.press(getByTestId("confirm-booking-btn"))
    expect(store.getState().bookings.bySlotKey[SLOT_KEY].status).toBe("pending")
  })

  it("allows offline booking from cached slots (fetch → offline → book)", () => {
    // Start online — initial data fetch would have succeeded
    mockIsConnected = true
    const store = createStore()

    const { getByTestId, queryByTestId, rerender } = render(
      <BookingConfirmationScreen navigation={mockNavigation} route={mockRoute} />,
      { wrapper: createWrapper(store) },
    )

    // Verify online state — no offline banner
    expect(queryByTestId("offline-banner")).toBeNull()

    // Go offline — simulates network dropping after initial fetch
    mockIsConnected = false
    rerender(<BookingConfirmationScreen navigation={mockNavigation} route={mockRoute} />)

    // Offline banner should appear
    expect(getByTestId("offline-banner")).toBeTruthy()

    // Book from cached slot — should create pending booking
    fireEvent.press(getByTestId("confirm-booking-btn"))
    const booking = store.getState().bookings.bySlotKey[SLOT_KEY]
    expect(booking).toBeDefined()
    expect(booking.status).toBe("pending")
    expect(booking.doctorId).toBe(SLOT.doctorId)
  })
})
