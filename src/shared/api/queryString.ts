export function buildQueryString(params: object) {
  const searchParams = new URLSearchParams()

  for (const [key, value] of Object.entries(params) as Array<
    [string, unknown]
  >) {
    if (value === undefined || value === null || value === '') {
      continue
    }

    searchParams.set(key, String(value))
  }

  const query = searchParams.toString()
  return query.length > 0 ? `?${query}` : ''
}
