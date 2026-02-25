import { api } from "@/services/api"
import type { Doctor, PaginatedResult } from "@/types"
import type { RawScheduleEntry } from "@/utils/slotUtils"

export interface DoctorScheduleResult {
  entries: RawScheduleEntry[]
  timezone: string
}

class ShiftCare {
  getDoctors = async (): Promise<Doctor[]> => {
    const response = await api.getDoctors()
    if (response.kind !== "ok") {
      throw new Error(response.kind)
    }
    return response.doctors
  }

  getDoctorsPaginated = async (page: number, perPage: number): Promise<PaginatedResult<Doctor>> => {
    const response = await api.getDoctorsPaginated(page, perPage)
    if (response.kind !== "ok") {
      throw new Error(response.kind)
    }
    return response.result
  }

  getDoctorSchedule = async (doctorId: string): Promise<DoctorScheduleResult> => {
    const response = await api.getDoctorSchedule(doctorId)
    if (response.kind !== "ok") {
      throw new Error(response.kind)
    }
    return { entries: response.entries, timezone: response.timezone }
  }
}

export const ShiftCareService = new ShiftCare()
