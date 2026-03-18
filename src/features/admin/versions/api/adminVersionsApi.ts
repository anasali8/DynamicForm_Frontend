import { buildQueryString, httpClient } from '../../../../shared/api'
import type {
  CreateVersionRequest,
  FormVersionDetailDto,
  FormVersionSummaryPagedDto,
  PaginationQuery,
} from '../../../../shared/types'

export const adminVersionsApi = {
  listVersions(formId: number, query: PaginationQuery) {
    const queryString = buildQueryString(query)
    return httpClient.get<FormVersionSummaryPagedDto>(
      `/api/admin/forms/${formId}/versions${queryString}`,
    )
  },

  getVersionDetail(formId: number, versionId: number) {
    return httpClient.get<FormVersionDetailDto>(
      `/api/admin/forms/${formId}/versions/${versionId}`,
    )
  },

  createVersion(formId: number, payload: CreateVersionRequest = {}) {
    return httpClient.post<FormVersionDetailDto, CreateVersionRequest>(
      `/api/admin/forms/${formId}/versions`,
      payload,
    )
  },

  publishVersion(formId: number, versionId: number) {
    return httpClient.post<FormVersionDetailDto>(
      `/api/admin/forms/${formId}/versions/${versionId}/publish`,
    )
  },

  archiveVersion(formId: number, versionId: number) {
    return httpClient.post<FormVersionDetailDto>(
      `/api/admin/forms/${formId}/versions/${versionId}/archive`,
    )
  },
}
