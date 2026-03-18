import type { ApiPagedData } from './api'
import type { FormVersionDetailDto, FormSummaryDto } from './forms'

export interface UserCurrentFormDto {
  formId: number
  formName: string
  formCode: string
  currentPublishedVersion: FormVersionDetailDto
}

export interface SubmitFormRequest {
  userId: string
  submissionData: Record<string, unknown>
}

export interface SubmitFormResponseDto {
  submissionId: number
  formId: number
  formVersionId: number
  userId: string
  submittedAt: string
}

export interface SubmissionSummaryDto {
  id: number
  formId: number
  formVersionId: number
  userId: string
  submittedAt: string
}

export interface SubmissionFieldDto {
  name: string
  label: string
  type: number
  groupKey: string | null
  bindingKey: string | null
  order: number
  rawValue: unknown
  displayValue: string
}

export interface SubmissionGroupDto {
  groupKey: string | null
  fields: SubmissionFieldDto[]
}

export interface SubmissionDetailDto {
  id: number
  formId: number
  formVersionId: number
  userId: string
  submittedAt: string
  groups: SubmissionGroupDto[]
}

export type UserFormSummaryPagedDto = ApiPagedData<FormSummaryDto>
export type SubmissionSummaryPagedDto = ApiPagedData<SubmissionSummaryDto>
