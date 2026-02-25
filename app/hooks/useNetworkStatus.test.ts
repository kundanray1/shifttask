import { createElement, type ReactNode } from "react"
import { AppState } from "react-native"
import { configureStore } from "@reduxjs/toolkit"
import { renderHook, act, waitFor } from "@testing-library/react-native"
import { Provider as ReduxProvider } from "react-redux"

import bookingsReducer from "@/store/bookingsSlice"
import networkReducer from "@/store/networkSlice"
import selectionReducer from "@/store/selectionSlice"

import { useNetworkListener, useNetworkStatus } from "./useNetworkStatus"

type NetInfoCallback = (state: {
  isConnected: boolean | null
  isInternetReachable: boolean | null
}) => void

let netInfoCallback: NetInfoCallback | null = null
const mockAddEventListener = jest.fn((cb: NetInfoCallback) => {
  netInfoCallback = cb
  return jest.fn()
})
const mockFetch = jest.fn()

jest.mock("@react-native-community/netinfo", () => ({
  addEventListener: (cb: any) => mockAddEventListener(cb),
  fetch: () => mockFetch(),
}))

jest.mock("@/config/env", () => ({
  getAvailabilityApiUrl: () => "https://example.com/api",
}))

function createStore() {
  return configureStore({
    reducer: {
      network: networkReducer,
      bookings: bookingsReducer,
      selection: selectionReducer,
    },
  })
}

function createWrapper(store: ReturnType<typeof createStore>) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(ReduxProvider, { store } as any, children)
  }
}

describe("useNetworkListener", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    netInfoCallback = null
    mockFetch.mockResolvedValue({ isConnected: true, isInternetReachable: true })
    ;(globalThis as any).fetch = jest.fn().mockResolvedValue({ ok: true })
  })

  it("subscribes to NetInfo on mount", () => {
    const store = createStore()
    renderHook(() => useNetworkListener(), { wrapper: createWrapper(store) })
    expect(mockAddEventListener).toHaveBeenCalledTimes(1)
  })

  it("dispatches offline when NetInfo reports isConnected=false", async () => {
    const store = createStore()
    renderHook(() => useNetworkListener(), { wrapper: createWrapper(store) })

    await act(async () => {
      netInfoCallback?.({ isConnected: false, isInternetReachable: false })
    })

    await waitFor(() => {
      expect(store.getState().network.isConnected).toBe(false)
    })
    expect((globalThis as any).fetch).not.toHaveBeenCalled()
  })

  it("dispatches online after ping when NetInfo reports connected", async () => {
    ;(globalThis as any).fetch = jest.fn().mockResolvedValue({ ok: true })
    const store = createStore()
    renderHook(() => useNetworkListener(), { wrapper: createWrapper(store) })

    await act(async () => {
      netInfoCallback?.({ isConnected: true, isInternetReachable: true })
    })

    await waitFor(() => {
      expect(store.getState().network.isConnected).toBe(true)
    })
    expect((globalThis as any).fetch).toHaveBeenCalled()
  })

  it("dispatches offline when ping fails despite NetInfo connected", async () => {
    ;(globalThis as any).fetch = jest.fn().mockRejectedValue(new Error("no network"))
    const store = createStore()
    renderHook(() => useNetworkListener(), { wrapper: createWrapper(store) })

    await act(async () => {
      netInfoCallback?.({ isConnected: true, isInternetReachable: true })
    })

    await waitFor(() => {
      expect(store.getState().network.isConnected).toBe(false)
    })
  })

  it("re-checks connectivity when AppState goes to active", async () => {
    mockFetch.mockResolvedValue({ isConnected: true, isInternetReachable: true })
    const addSpy = jest.spyOn(AppState, "addEventListener")
    const store = createStore()

    renderHook(() => useNetworkListener(), { wrapper: createWrapper(store) })

    expect(addSpy).toHaveBeenCalledWith("change", expect.any(Function))
    const handler = addSpy.mock.calls.find((c) => c[0] === "change")?.[1]
    expect(handler).toBeDefined()

    await act(async () => {
      handler?.("active" as any)
    })

    expect(mockFetch).toHaveBeenCalled()
    addSpy.mockRestore()
  })
})

describe("useNetworkStatus", () => {
  it("returns isConnected from Redux (default true)", () => {
    const store = createStore()
    const { result } = renderHook(() => useNetworkStatus(), { wrapper: createWrapper(store) })
    expect(result.current.isConnected).toBe(true)
    expect(result.current.isInternetReachable).toBeNull()
  })

  it("reflects store changes", () => {
    const store = createStore()
    const { result } = renderHook(() => useNetworkStatus(), { wrapper: createWrapper(store) })

    act(() => {
      store.dispatch({
        type: "network/setNetworkStatus",
        payload: { isConnected: false, isInternetReachable: false },
      })
    })

    expect(result.current.isConnected).toBe(false)
    expect(result.current.isInternetReachable).toBe(false)
  })
})
