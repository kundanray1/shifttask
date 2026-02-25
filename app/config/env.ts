export function getAvailabilityApiUrl(): string {
  const url = process.env.EXPO_PUBLIC_AVAILABILITY_API_URL
  if (!url) {
    throw new Error(
      "EXPO_PUBLIC_AVAILABILITY_API_URL is not set. Copy .env.example to .env and configure it.",
    )
  }
  return url
}
