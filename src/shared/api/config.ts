const DEFAULT_API_BASE_URL = 'https://dynamicformapi.azurewebsites.net'

const environmentBaseUrl = import.meta.env.VITE_API_BASE_URL as
  | string
  | undefined

export const API_BASE_URL = (environmentBaseUrl ?? DEFAULT_API_BASE_URL).replace(
  /\/+$/,
  '',
)

export const DEFAULT_JSON_HEADERS: HeadersInit = {
  Accept: 'application/json',
}
