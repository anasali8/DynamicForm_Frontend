import { buildQueryString, httpClient } from '../../../../shared/api'
import type {
  AddLookupItemRequest,
  CreateLookupTableRequest,
  LookupItemDto,
  LookupTableDetailDto,
  LookupTableSummaryPagedDto,
  PaginationQuery,
  ReorderLookupItemsRequest,
  SetLookupItemActiveStateRequest,
  UpdateLookupItemRequest,
  UpdateLookupTableRequest,
} from '../../../../shared/types'

export const adminLookupsApi = {
  createLookupTable(payload: CreateLookupTableRequest) {
    return httpClient.post<LookupTableDetailDto, CreateLookupTableRequest>(
      '/api/admin/lookups',
      payload,
    )
  },

  listLookupTables(query: PaginationQuery) {
    const queryString = buildQueryString(query)
    return httpClient.get<LookupTableSummaryPagedDto>(`/api/admin/lookups${queryString}`)
  },

  getLookupTable(lookupId: number) {
    return httpClient.get<LookupTableDetailDto>(`/api/admin/lookups/${lookupId}`)
  },

  updateLookupTable(lookupId: number, payload: UpdateLookupTableRequest) {
    return httpClient.put<LookupTableDetailDto, UpdateLookupTableRequest>(
      `/api/admin/lookups/${lookupId}`,
      payload,
    )
  },

  archiveLookupTable(lookupId: number) {
    return httpClient.post<LookupTableDetailDto>(`/api/admin/lookups/${lookupId}/archive`)
  },

  addLookupItem(lookupId: number, payload: AddLookupItemRequest) {
    return httpClient.post<LookupItemDto, AddLookupItemRequest>(
      `/api/admin/lookups/${lookupId}/items`,
      payload,
    )
  },

  updateLookupItem(lookupId: number, itemId: number, payload: UpdateLookupItemRequest) {
    return httpClient.put<LookupItemDto, UpdateLookupItemRequest>(
      `/api/admin/lookups/${lookupId}/items/${itemId}`,
      payload,
    )
  },

  setLookupItemActiveState(
    lookupId: number,
    itemId: number,
    payload: SetLookupItemActiveStateRequest,
  ) {
    return httpClient.put<LookupItemDto, SetLookupItemActiveStateRequest>(
      `/api/admin/lookups/${lookupId}/items/${itemId}/active-state`,
      payload,
    )
  },

  reorderLookupItems(lookupId: number, payload: ReorderLookupItemsRequest) {
    return httpClient.put<LookupItemDto[], ReorderLookupItemsRequest>(
      `/api/admin/lookups/${lookupId}/items/reorder`,
      payload,
    )
  },
}
