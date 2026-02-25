/**
 * This Api class lets you define an API endpoint and methods to request
 * data and process it.
 */
import { ApiResponse, ApisauceInstance, create } from "apisauce"

import Config from "@/config"
import { getAvailabilityApiUrl } from "@/config/env"
import type { Doctor, DoctorId } from "@/types"
import { paginateArray, type PaginatedResult } from "@/types"

import { GeneralApiProblem, getGeneralApiProblem } from "./apiProblem"
import type { ApiConfig, ApiAvailabilityResponse, EpisodeItem } from "./types"

/**
 * Configuring the apisauce instance.
 */
export const DEFAULT_API_CONFIG: ApiConfig = {
  url: Config.API_URL,
  timeout: 10000,
}

/**
 * Manages all requests to the API. You can use this class to build out
 * various requests that you need to call from your backend API.
 */
export class Api {
  apisauce: ApisauceInstance
  config: ApiConfig

  /**
   * Set up our API instance. Keep this lightweight!
   */
  constructor(config: ApiConfig = DEFAULT_API_CONFIG) {
    this.config = config
    this.apisauce = create({
      baseURL: this.config.url,
      timeout: this.config.timeout,
      headers: {
        Accept: "application/json",
      },
    })
  }

  /**
   * Gets list of doctors derived from availability data.
   * Fetches available.json and returns unique doctors (by name).
   */
  async getDoctors(): Promise<{ kind: "ok"; doctors: Doctor[] } | GeneralApiProblem> {
    const response: ApiResponse<ApiAvailabilityResponse> =
      await this.apisauce.get(getAvailabilityApiUrl())

    if (!response.ok) {
      const problem = getGeneralApiProblem(response)
      if (problem) return problem
    }

    try {
      const raw = response.data ?? []
      const seen = new Set<string>()
      const doctors: Doctor[] = []
      for (const item of raw) {
        const name = (item.name ?? "").trim()
        if (!name || seen.has(name)) continue
        seen.add(name)
        const id: DoctorId = name
        doctors.push({ id, name })
      }
      return { kind: "ok", doctors }
    } catch (e) {
      if (__DEV__ && e instanceof Error) {
        console.error(`Bad data: ${e.message}\n${response.data}`, e.stack)
      }
      return { kind: "bad-data" }
    }
  }

  /**
   * Gets a paginated page of doctors (client-side pagination).
   */
  async getDoctorsPaginated(
    page: number,
    perPage: number,
  ): Promise<{ kind: "ok"; result: PaginatedResult<Doctor> } | GeneralApiProblem> {
    const response = await this.getDoctors()
    if (response.kind !== "ok") return response
    const result = paginateArray(response.doctors, page, perPage)
    return { kind: "ok", result }
  }

  /* ---------- Demo (legacy): non-functional, return empty to keep imports working ---------- */

  /**
   * @deprecated Demo data. Returns empty list; no network call.
   */
  async getEpisodes(): Promise<{ kind: "ok"; episodes: EpisodeItem[] } | GeneralApiProblem> {
    return { kind: "ok", episodes: [] }
  }

  /**
   * @deprecated Demo data. Returns empty paginated result; no network call.
   */
  async getEpisodesPaginated(
    page: number,
    perPage: number,
  ): Promise<{ kind: "ok"; result: PaginatedResult<EpisodeItem> } | GeneralApiProblem> {
    return { kind: "ok", result: paginateArray([], page, perPage) }
  }
}

// Singleton instance of the API for convenience
export const api = new Api()
