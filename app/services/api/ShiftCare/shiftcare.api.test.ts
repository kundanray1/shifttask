import { api } from "@/services/api"

import { ShiftCareService } from "./shiftcare.api"

jest.mock("@/services/api", () => ({
  api: {
    getDoctors: jest.fn(),
    getDoctorsPaginated: jest.fn(),
  },
}))

describe("ShiftCareService", () => {
  afterEach(() => {
    jest.clearAllMocks()
  })

  it("throws when getDoctors returns an error kind", async () => {
    ;(api.getDoctors as jest.Mock).mockResolvedValue({ kind: "bad-data" })
    await expect(ShiftCareService.getDoctors()).rejects.toThrow("bad-data")
  })

  it("throws when getDoctorsPaginated returns an error kind", async () => {
    ;(api.getDoctorsPaginated as jest.Mock).mockResolvedValue({ kind: "server" })
    await expect(ShiftCareService.getDoctorsPaginated(1, 10)).rejects.toThrow("server")
  })
})
