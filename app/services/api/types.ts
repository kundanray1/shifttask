import type { Doctor } from "@/types"

export interface ApiAvailabilityItem {
  name: string
  timezone: string
  day_of_week: string
  available_at: string
  available_until: string
}

export type ApiAvailabilityResponse = ApiAvailabilityItem[]

export type { Doctor }

export interface ApiConfig {
  url: string
  timeout: number
}
