import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

export interface NetworkState {
  isConnected: boolean
  isInternetReachable: boolean | null
}

const initialState: NetworkState = {
  isConnected: true,
  isInternetReachable: null,
}

const networkSlice = createSlice({
  name: "network",
  initialState,
  reducers: {
    setNetworkStatus(
      state,
      action: PayloadAction<{ isConnected: boolean; isInternetReachable: boolean | null }>,
    ) {
      state.isConnected = action.payload.isConnected
      state.isInternetReachable = action.payload.isInternetReachable
    },
  },
})

export const { setNetworkStatus } = networkSlice.actions

export const selectIsConnected = (state: { network: NetworkState }) => state.network.isConnected

export const selectIsInternetReachable = (state: { network: NetworkState }) =>
  state.network.isInternetReachable

export default networkSlice.reducer
