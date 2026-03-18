import { buildQueryString, httpClient } from '../../../../shared/api'
import type {
  CreateFormRequest,
  FormDetailDto,
  FormSummaryPagedDto,
  PaginationQuery,
  UpdateFormRequest,
} from '../../../../shared/types'

export const adminFormsApi = {
  createForm(payload: CreateFormRequest) {
    return httpClient.post<FormDetailDto, CreateFormRequest>('/api/admin/forms', payload)
  },

  listForms(query: PaginationQuery) {
    const queryString = buildQueryString(query)
    return httpClient.get<FormSummaryPagedDto>(`/api/admin/forms${queryString}`)
  },

  getFormById(formId: number) {
    return httpClient.get<FormDetailDto>(`/api/admin/forms/${formId}`)
  },

  updateForm(formId: number, payload: UpdateFormRequest) {
    return httpClient.put<FormDetailDto, UpdateFormRequest>(
      `/api/admin/forms/${formId}`,
      payload,
    )
  },

  archiveForm(formId: number) {
    return httpClient.post<FormDetailDto>(`/api/admin/forms/${formId}/archive`)
  },
}
