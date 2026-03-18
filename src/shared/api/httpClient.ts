import type {
  ApiProblemDetails,
  ApiSuccessEnvelope,
  ApiValidationProblemDetails,
} from '../types'
import { notifyError } from '../ui/notifications'
import { API_BASE_URL, DEFAULT_JSON_HEADERS } from './config'
import type { ApiProblem, HttpRequestOptions } from './types'

function toAbsoluteUrl(path: string) {
  if (/^https?:\/\//i.test(path)) {
    return path
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${API_BASE_URL}${normalizedPath}`
}

function hasJsonContentType(response: Response) {
  return response.headers.get('content-type')?.includes('application/json')
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isApiSuccessEnvelope<TData>(
  value: unknown,
): value is ApiSuccessEnvelope<TData> {
  return (
    isObject(value) &&
    value.success === true &&
    'data' in value &&
    'message' in value
  )
}

export class ApiHttpError extends Error {
  public readonly status: number
  public readonly problem?: ApiProblem

  constructor(status: number, problem?: ApiProblem) {
    super(problem?.detail ?? problem?.title ?? `HTTP error ${status}`)
    this.name = 'ApiHttpError'
    this.status = status
    this.problem = problem
  }
}

class HttpClient {
  async requestEnvelope<TData, TBody = unknown>(
    path: string,
    options: HttpRequestOptions<TBody> = {},
  ): Promise<ApiSuccessEnvelope<TData>> {
    const url = toAbsoluteUrl(path)
    const headers = new Headers({ ...DEFAULT_JSON_HEADERS, ...options.headers })

    const requestInit: RequestInit = {
      method: options.method ?? 'GET',
      headers,
      signal: options.signal,
    }

    if (options.body !== undefined && options.body !== null) {
      if (options.body instanceof FormData) {
        requestInit.body = options.body
        headers.delete('Content-Type')
      } else {
        headers.set('Content-Type', 'application/json')
        requestInit.body = JSON.stringify(options.body)
      }
    }

    let response: Response
    try {
      response = await fetch(url, requestInit)
    } catch (error) {
      notifyError('Network error. Please check your connection and try again.')
      throw error
    }

    if (!response.ok) {
      let problem: ApiProblemDetails | ApiValidationProblemDetails | undefined

      if (hasJsonContentType(response)) {
        const parsed = (await response.json()) as unknown
        if (isObject(parsed)) {
          problem = parsed as unknown as
            | ApiProblemDetails
            | ApiValidationProblemDetails
        }
      }

      notifyError(problem?.detail ?? problem?.title ?? `Request failed (${response.status}).`)

      throw new ApiHttpError(response.status, problem)
    }

    if (response.status === 204) {
      return {
        success: true,
        data: null as TData,
        message: null,
      }
    }

    const body = (await response.json()) as unknown

    if (!isApiSuccessEnvelope<TData>(body)) {
      throw new Error('Unexpected API response shape. Expected success envelope.')
    }

    return body
  }

  async request<TData, TBody = unknown>(
    path: string,
    options: HttpRequestOptions<TBody> = {},
  ) {
    const envelope = await this.requestEnvelope<TData, TBody>(path, options)
    return envelope.data
  }

  get<TData>(path: string, options?: Omit<HttpRequestOptions, 'method' | 'body'>) {
    return this.request<TData>(path, { ...options, method: 'GET' })
  }

  post<TData, TBody = unknown>(
    path: string,
    body?: TBody,
    options?: Omit<HttpRequestOptions<TBody>, 'method' | 'body'>,
  ) {
    return this.request<TData, TBody>(path, { ...options, method: 'POST', body })
  }

  put<TData, TBody = unknown>(
    path: string,
    body?: TBody,
    options?: Omit<HttpRequestOptions<TBody>, 'method' | 'body'>,
  ) {
    return this.request<TData, TBody>(path, { ...options, method: 'PUT', body })
  }

  patch<TData, TBody = unknown>(
    path: string,
    body?: TBody,
    options?: Omit<HttpRequestOptions<TBody>, 'method' | 'body'>,
  ) {
    return this.request<TData, TBody>(path, { ...options, method: 'PATCH', body })
  }

  delete<TData>(
    path: string,
    options?: Omit<HttpRequestOptions, 'method' | 'body'>,
  ) {
    return this.request<TData>(path, { ...options, method: 'DELETE' })
  }
}

export const httpClient = new HttpClient()
