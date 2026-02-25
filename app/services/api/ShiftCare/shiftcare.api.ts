import { api } from "@/services/api"
import type { Doctor, PaginatedResult } from "@/types"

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
}

export const ShiftCareService = new ShiftCare()
