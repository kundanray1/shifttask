import networkReducer, {
  setNetworkStatus,
  selectIsConnected,
  selectIsInternetReachable,
  type NetworkState,
} from "./networkSlice"

const initialState: NetworkState = {
  isConnected: true,
  isInternetReachable: null,
}

describe("networkSlice", () => {
  describe("reducer", () => {
    it("returns initial state", () => {
      const state = networkReducer(undefined, { type: "@@INIT" })
      expect(state).toEqual(initialState)
    })

    it("sets connected state", () => {
      const state = networkReducer(
        initialState,
        setNetworkStatus({ isConnected: false, isInternetReachable: false }),
      )
      expect(state.isConnected).toBe(false)
      expect(state.isInternetReachable).toBe(false)
    })

    it("sets back to online", () => {
      const offline: NetworkState = { isConnected: false, isInternetReachable: false }
      const state = networkReducer(
        offline,
        setNetworkStatus({ isConnected: true, isInternetReachable: true }),
      )
      expect(state.isConnected).toBe(true)
      expect(state.isInternetReachable).toBe(true)
    })

    it("handles isInternetReachable null", () => {
      const state = networkReducer(
        initialState,
        setNetworkStatus({ isConnected: true, isInternetReachable: null }),
      )
      expect(state.isConnected).toBe(true)
      expect(state.isInternetReachable).toBeNull()
    })
  })

  describe("selectors", () => {
    it("selectIsConnected returns isConnected", () => {
      const root = { network: { isConnected: false, isInternetReachable: true } }
      expect(selectIsConnected(root)).toBe(false)
    })

    it("selectIsConnected returns true by default", () => {
      const root = { network: initialState }
      expect(selectIsConnected(root)).toBe(true)
    })

    it("selectIsInternetReachable returns null initially", () => {
      const root = { network: initialState }
      expect(selectIsInternetReachable(root)).toBeNull()
    })

    it("selectIsInternetReachable returns stored value", () => {
      const root = { network: { isConnected: true, isInternetReachable: true } }
      expect(selectIsInternetReachable(root)).toBe(true)
    })

    it("selectIsInternetReachable returns false when offline", () => {
      const root = { network: { isConnected: false, isInternetReachable: false } }
      expect(selectIsInternetReachable(root)).toBe(false)
    })
  })
})
