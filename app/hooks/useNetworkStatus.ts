import { useEffect, useRef } from "react"
import { AppState, type AppStateStatus } from "react-native"
import NetInfo from "@react-native-community/netinfo"

import { getAvailabilityApiUrl } from "@/config/env"
import { useAppDispatch, useAppSelector } from "@/store"
import type { AppDispatch } from "@/store"
import {
  selectIsConnected,
  selectIsInternetReachable,
  setNetworkStatus,
} from "@/store/networkSlice"

const PING_TIMEOUT_MS = 5_000

function devLog(msg: string) {
  if (__DEV__) console.log(`[Network] ${msg}`)
}

async function pingApi(): Promise<boolean> {
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), PING_TIMEOUT_MS)
    const res = await fetch(getAvailabilityApiUrl(), {
      method: "HEAD",
      signal: controller.signal,
    })
    clearTimeout(timeout)
    return res.ok
  } catch {
    return false
  }
}

async function resolveConnectivity(
  netConnected: boolean | null,
  netReachable: boolean | null,
): Promise<boolean> {
  if (netConnected === false) return false

  const reachable = await pingApi()
  devLog(`resolve: netConnected=${netConnected} netReachable=${netReachable} ping=${reachable}`)
  return reachable
}

/**
 * Sets up NetInfo + AppState listeners and dispatches connectivity
 * changes to Redux. Call once at the app root.
 * Uses a dispatch ref to avoid stale closures in listener callbacks.
 */
export function useNetworkListener() {
  const dispatch = useAppDispatch()
  const dispatchRef = useRef<AppDispatch>(dispatch)
  dispatchRef.current = dispatch

  useEffect(() => {
    const update = (isConnected: boolean, isInternetReachable: boolean | null) => {
      dispatchRef.current(setNetworkStatus({ isConnected, isInternetReachable }))
    }

    const unsub = NetInfo.addEventListener(async (state) => {
      const online = await resolveConnectivity(state.isConnected, state.isInternetReachable)
      devLog(`event → online=${online}`)
      update(online, state.isInternetReachable)
    })

    const handleAppState = async (next: AppStateStatus) => {
      if (next === "active") {
        devLog("AppState → active, re-checking connectivity")
        const state = await NetInfo.fetch()
        const online = await resolveConnectivity(state.isConnected, state.isInternetReachable)
        devLog(`refresh → online=${online}`)
        update(online, state.isInternetReachable)
      }
    }
    const appSub = AppState.addEventListener("change", handleAppState)

    return () => {
      unsub()
      appSub.remove()
    }
  }, [])

  return null
}

/**
 * Returns the current network connectivity from Redux.
 * Pure selector — no side effects. Safe to call from any component.
 */
export function useNetworkStatus() {
  const isConnected = useAppSelector(selectIsConnected)
  const isInternetReachable = useAppSelector(selectIsInternetReachable)
  return { isConnected, isInternetReachable }
}
