import Constants from "expo-constants"

const DEFAULT_AVAILABILITY_API_URL =
  "https://raw.githubusercontent.com/suyogshiftcare/jsontest/main/available.json"

export function getAvailabilityApiUrl(): string {
  return Constants.expoConfig?.extra?.AVAILABILITY_API_URL ?? DEFAULT_AVAILABILITY_API_URL
}
