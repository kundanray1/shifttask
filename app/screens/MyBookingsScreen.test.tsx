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
})
