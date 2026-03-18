import type { ApiPagedData } from './api'

export interface LookupItemDto {
  id: number
  lookupTableId: number
  value: string
  label: string
  order: number
  parentValue: string | null
  isActive: boolean
}

export interface LookupTableSummaryDto {
  id: number
  name: string
  code: string
  description: string
  isActive?: boolean
  createdAt?: string
  updatedAt?: string
}

export interface LookupTableDetailDto extends LookupTableSummaryDto {
  items: LookupItemDto[]
}

export interface CreateLookupTableRequest {
  name: string
  code: string
  description: string
}

export interface UpdateLookupTableRequest {
  name: string
  description: string
}

export interface AddLookupItemRequest {
  value: string
  label: string
  order: number
  parentValue: string | null
}

export interface UpdateLookupItemRequest {
  label: string
  order: number
  parentValue: string | null
}

export interface SetLookupItemActiveStateRequest {
  isActive: boolean
}

export interface ReorderLookupItem {
  lookupItemId: number
  order: number
}

export interface ReorderLookupItemsRequest {
  items: ReorderLookupItem[]
}

export type LookupTableSummaryPagedDto = ApiPagedData<LookupTableSummaryDto>
