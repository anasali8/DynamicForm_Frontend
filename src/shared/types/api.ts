export interface ApiSuccessEnvelope<TData> {
  success: true
  data: TData
  message: string | null
}

export interface ApiPagedData<TItem> {
  items: TItem[]
  pageNumber: number
  pageSize: number
  totalCount: number
}

export interface ApiProblemDetails {
  type: string
  title: string
  status: number
  detail?: string
  instance?: string
}

export interface ApiValidationProblemDetails extends ApiProblemDetails {
  errors: Record<string, string[]>
}

export interface PaginationQuery {
  pageNumber?: number
  pageSize?: number
}
