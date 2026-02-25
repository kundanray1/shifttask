import { paginateArray } from "./pagination"

describe("paginateArray", () => {
  const items = ["a", "b", "c", "d", "e"]

  it("returns first page with correct meta", () => {
    const result = paginateArray(items, 1, 2)
    expect(result.data).toEqual(["a", "b"])
    expect(result.meta).toEqual({
      page: 1,
      perPage: 2,
      total: 5,
      totalPages: 3,
      hasNext: true,
      hasPrev: false,
    })
  })

  it("returns middle page", () => {
    const result = paginateArray(items, 2, 2)
    expect(result.data).toEqual(["c", "d"])
    expect(result.meta.hasNext).toBe(true)
    expect(result.meta.hasPrev).toBe(true)
  })

  it("returns last page (partial)", () => {
    const result = paginateArray(items, 3, 2)
    expect(result.data).toEqual(["e"])
    expect(result.meta.hasNext).toBe(false)
    expect(result.meta.hasPrev).toBe(true)
  })

  it("returns all items when perPage >= total", () => {
    const result = paginateArray(items, 1, 10)
    expect(result.data).toEqual(items)
    expect(result.meta.totalPages).toBe(1)
    expect(result.meta.hasNext).toBe(false)
    expect(result.meta.hasPrev).toBe(false)
  })

  it("clamps page to 1 if given 0 or negative", () => {
    const result = paginateArray(items, 0, 2)
    expect(result.meta.page).toBe(1)
    expect(result.data).toEqual(["a", "b"])
  })

  it("returns empty data for empty array", () => {
    const result = paginateArray([], 1, 5)
    expect(result.data).toEqual([])
    expect(result.meta.total).toBe(0)
    expect(result.meta.totalPages).toBe(1)
  })

  it("returns empty data when perPage is 0", () => {
    const result = paginateArray(items, 1, 0)
    expect(result.data).toEqual([])
    expect(result.meta.totalPages).toBe(0)
  })

  it("returns empty data for out-of-range page", () => {
    const result = paginateArray(items, 99, 2)
    expect(result.data).toEqual([])
    expect(result.meta.page).toBe(99)
    expect(result.meta.hasNext).toBe(false)
  })
})
