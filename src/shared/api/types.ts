import type {
  ApiProblemDetails,
  ApiSuccessEnvelope,
  ApiValidationProblemDetails,
} from '../types'

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface HttpRequestOptions<TBody = unknown> {
  method?: HttpMethod
  body?: TBody
  headers?: HeadersInit
  signal?: AbortSignal
}

export type ApiProblem = ApiProblemDetails | ApiValidationProblemDetails

export type ApiEnvelope<TData> = ApiSuccessEnvelope<TData>
