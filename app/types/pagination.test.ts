import { paginateArray } from "./pagination"

describe("paginateArray", () => {
  const items = ["a", "b", "c", "d", "e"]

  it("clamps page to 1 when given 0", () => {
    const result = paginateArray(items, 0, 2)
    expect(result.meta.page).toBe(1)
    expect(result.data).toEqual(["a", "b"])
  })

  it("returns empty data for empty input array", () => {
    const result = paginateArray([], 1, 5)
    expect(result.data).toEqual([])
    expect(result.meta.total).toBe(0)
  })

  it("returns empty data when perPage is 0", () => {
    const result = paginateArray(items, 1, 0)
    expect(result.data).toEqual([])
    expect(result.meta.totalPages).toBe(0)
  })

  it("returns empty data for out-of-range page", () => {
    const result = paginateArray(items, 99, 2)
    expect(result.data).toEqual([])
    expect(result.meta.hasNext).toBe(false)
  })
})
