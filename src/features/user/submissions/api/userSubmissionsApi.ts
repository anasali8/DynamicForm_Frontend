import { buildQueryString, httpClient } from '../../../../shared/api'
import type {
  SubmissionDetailDto,
  SubmissionSummaryPagedDto,
} from '../../../../shared/types'

interface SubmissionListQuery {
  pageNumber?: number
  pageSize?: number
  userId?: string
}

export const userSubmissionsApi = {
  listSubmissions(formCode: string, query: SubmissionListQuery) {
    const queryString = buildQueryString(query)
    return httpClient.get<SubmissionSummaryPagedDto>(
      `/api/forms/${formCode}/submissions${queryString}`,
    )
  },

  getSubmissionById(submissionId: number) {
    return httpClient.get<SubmissionDetailDto>(`/api/submissions/${submissionId}`)
  },
}
