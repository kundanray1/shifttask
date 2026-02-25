import type { Doctor } from "@/types"

/**
 * API types for doctors / availability (primary).
 * Dataset: available.json — array of availability windows per doctor.
 */
export interface ApiAvailabilityItem {
  name: string
  timezone: string
  day_of_week: string
  available_at: string
  available_until: string
}

/** Raw response from available.json. */
export type ApiAvailabilityResponse = ApiAvailabilityItem[]

/**
 * Re-export domain type for API layer.
 * Doctors are derived from availability data (unique by name).
 */
export type { Doctor }

/**
 * The options used to configure apisauce.
 */
export interface ApiConfig {
  /**
   * The URL of the api.
   */
  url: string

  /**
   * Milliseconds before we timeout the request.
   */
  timeout: number
}

/* ---------- Demo (legacy): kept for import compatibility just for assignent, non-functional ---------- */

/** @deprecated Demo data only. Exported so existing imports do not break. */
export interface EpisodeItem {
  title: string
  pubDate: string
  link: string
  guid: string
  author: string
  thumbnail: string
  description: string
  content: string
  enclosure: {
    link: string
    type: string
    length: number
    duration: number
    rating: { scheme: string; value: string }
  }
  categories: string[]
}

/** @deprecated Demo data only. Exported so existing imports do not break. */
export interface ApiFeedResponse {
  status: string
  feed: {
    url: string
    title: string
    link: string
    author: string
    description: string
    image: string
  }
  items: EpisodeItem[]
}
