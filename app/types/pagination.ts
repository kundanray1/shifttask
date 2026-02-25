/**
 * Client-side pagination metadata.
 */
export interface PaginationMeta {
  page: number
  perPage: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

/**
 * A page of items with pagination metadata.
 */
export interface PaginatedResult<T> {
  data: T[]
  meta: PaginationMeta
}

/**
 * Slice a flat array into a page and attach pagination meta.
 * Use when the API returns a full array and the UI requests page + perPage.
 */
export function paginateArray<T>(
  items: T[],
  page: number,
  perPage: number,
): PaginatedResult<T> {
  const total = items.length
  const totalPages = perPage > 0 ? Math.max(1, Math.ceil(total / perPage)) : 0
  const oneBased = Math.max(1, page)
  const start = (oneBased - 1) * perPage
  const end = start + perPage
  const data = perPage > 0 ? items.slice(start, end) : []

  return {
    data,
    meta: {
      page: oneBased,
      perPage,
      total,
      totalPages,
      hasNext: oneBased < totalPages,
      hasPrev: oneBased > 1,
    },
  }
}
