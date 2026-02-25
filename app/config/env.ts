/**
 * Runtime config from app.config extra (populated from .env at build time).
 * Use for public URLs and feature flags. Do not put secrets here.
 */
import Constants from "expo-constants"

const DEFAULT_AVAILABILITY_API_URL =
  "https://raw.githubusercontent.com/suyogshiftcare/jsontest/main/available.json"

/** Availability/doctors API URL. Set EXPO_PUBLIC_AVAILABILITY_API_URL or AVAILABILITY_API_URL in .env */
export function getAvailabilityApiUrl(): string {
  return (
    Constants.expoConfig?.extra?.AVAILABILITY_API_URL ?? DEFAULT_AVAILABILITY_API_URL
  )
}
