import { ApiResponse, ApisauceInstance, create } from "apisauce"

import { getAvailabilityApiUrl } from "@/config/env"
import type { Doctor, DoctorId } from "@/types"
import { paginateArray, type PaginatedResult } from "@/types"
import type { RawScheduleEntry } from "@/utils/slotUtils"

import { GeneralApiProblem, getGeneralApiProblem } from "./apiProblem"
import type { ApiConfig, ApiAvailabilityResponse } from "./types"

export const DEFAULT_API_CONFIG: ApiConfig = {
  url: getAvailabilityApiUrl(),
  timeout: 10000,
}

export class Api {
  apisauce: ApisauceInstance
  config: ApiConfig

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

  async getDoctors(): Promise<{ kind: "ok"; doctors: Doctor[] } | GeneralApiProblem> {
    const response: ApiResponse<ApiAvailabilityResponse> = await this.apisauce.get(this.config.url)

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

  async getDoctorsPaginated(
    page: number,
    perPage: number,
  ): Promise<{ kind: "ok"; result: PaginatedResult<Doctor> } | GeneralApiProblem> {
    const response = await this.getDoctors()
    if (response.kind !== "ok") return response
    const result = paginateArray(response.doctors, page, perPage)
    return { kind: "ok", result }
  }

  async getDoctorSchedule(
    doctorId: DoctorId,
  ): Promise<{ kind: "ok"; entries: RawScheduleEntry[]; timezone: string } | GeneralApiProblem> {
    const response: ApiResponse<ApiAvailabilityResponse> = await this.apisauce.get(this.config.url)

    if (!response.ok) {
      const problem = getGeneralApiProblem(response)
      if (problem) return problem
    }

    try {
      const raw = response.data ?? []
      const doctorItems = raw.filter((item) => (item.name ?? "").trim() === doctorId)
      const timezone = doctorItems[0]?.timezone ?? "UTC"
      const entries: RawScheduleEntry[] = doctorItems.map((item) => ({
        day_of_week: item.day_of_week,
        available_at: item.available_at,
        available_until: item.available_until,
      }))
      return { kind: "ok", entries, timezone }
    } catch (e) {
      if (__DEV__ && e instanceof Error) {
        console.error(`Bad data: ${e.message}\n${response.data}`, e.stack)
      }
      return { kind: "bad-data" }
    }
  }
}

export const api = new Api()
