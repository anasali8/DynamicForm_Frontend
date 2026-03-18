import { buildQueryString, httpClient } from '../../../../shared/api'
import type {
  PaginationQuery,
  SubmitFormRequest,
  SubmitFormResponseDto,
  UserCurrentFormDto,
  UserFormSummaryPagedDto,
} from '../../../../shared/types'

export const userFormsApi = {
  listForms(query: PaginationQuery) {
    const queryString = buildQueryString(query)
    return httpClient.get<UserFormSummaryPagedDto>(`/api/forms${queryString}`)
  },

  getCurrentPublishedForm(formCode: string) {
    return httpClient.get<UserCurrentFormDto>(`/api/forms/${formCode}/current`)
  },

  submitForm(formCode: string, payload: SubmitFormRequest) {
    return httpClient.post<SubmitFormResponseDto, SubmitFormRequest>(
      `/api/forms/${formCode}/submit`,
      payload,
    )
  },
}
