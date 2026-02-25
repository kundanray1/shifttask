import { api } from "@/services/api"
import type { Doctor, PaginatedResult } from "@/types"

import { ShiftCareService } from "./shiftcare.api"

jest.mock("@/services/api", () => ({
  api: {
    getDoctors: jest.fn(),
    getDoctorsPaginated: jest.fn(),
  },
}))

const mockDoctors: Doctor[] = [
  { id: "Dr. Alice", name: "Dr. Alice" },
  { id: "Dr. Bob", name: "Dr. Bob" },
]

describe("ShiftCareService", () => {
  afterEach(() => {
    jest.clearAllMocks()
  })

  it("returns doctors on success", async () => {
    ;(api.getDoctors as jest.Mock).mockResolvedValue({ kind: "ok", doctors: mockDoctors })

    const result = await ShiftCareService.getDoctors()

    expect(api.getDoctors).toHaveBeenCalled()
    expect(result).toEqual(mockDoctors)
  })

  it("throws when getDoctors fails", async () => {
    ;(api.getDoctors as jest.Mock).mockResolvedValue({ kind: "bad-data" })

    await expect(ShiftCareService.getDoctors()).rejects.toThrow("bad-data")
  })

  it("returns paginated doctors on success", async () => {
    const result: PaginatedResult<Doctor> = {
      data: mockDoctors,
      meta: {
        page: 1,
        perPage: 10,
        total: 2,
        totalPages: 1,
        hasNext: false,
        hasPrev: false,
      },
    }
    ;(api.getDoctorsPaginated as jest.Mock).mockResolvedValue({ kind: "ok", result })

    const response = await ShiftCareService.getDoctorsPaginated(1, 10)

    expect(api.getDoctorsPaginated).toHaveBeenCalledWith(1, 10)
    expect(response).toEqual(result)
  })

  it("throws when getDoctorsPaginated fails", async () => {
    ;(api.getDoctorsPaginated as jest.Mock).mockResolvedValue({ kind: "server" })

    await expect(ShiftCareService.getDoctorsPaginated(1, 10)).rejects.toThrow("server")
  })
})
