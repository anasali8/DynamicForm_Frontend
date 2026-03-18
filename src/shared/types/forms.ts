import type { ApiPagedData } from './api'

export interface FormSummaryDto {
  id: number
  name: string
  code: string
  description: string
  createdAt: string
  updatedAt: string
}

export interface FormVersionSummaryDto {
  id: number
  formId: number
  versionNumber: number
  status: number
  isCurrent: boolean
  publishedAt: string | null
  createdAt?: string
  updatedAt?: string
}

export interface FormDetailDto extends FormSummaryDto {
  versions: FormVersionSummaryDto[]
}

export interface FieldOptionDto {
  value: string
  label: string
  order: number
  parentValue: string | null
}

export interface FormFieldDto {
  id: number
  formVersionId: number
  type: number
  label: string
  name: string
  isRequired: boolean
  order: number
  groupKey: string | null
  bindingKey: string | null
  regexPattern: string | null
  configJson: string
  optionsMode?: number
  lookupKey?: string | null
  activeOnly?: boolean
  options?: FieldOptionDto[]
}

export interface FormVersionDetailDto extends FormVersionSummaryDto {
  fields: FormFieldDto[]
}

export interface CreateFormRequest {
  name: string
  code: string
  description: string
}

export interface UpdateFormRequest {
  name: string
  description: string
}

export interface CreateVersionRequest {
  sourceVersionId?: number
}

export interface AddFieldRequest {
  type: number
  label: string
  name: string
  isRequired: boolean
  order: number
  groupKey: string | null
  bindingKey: string | null
  regexPattern: string | null
  configJson: string
}

export interface UpdateFieldRequest {
  type?: number
  label: string
  name?: string
  isRequired: boolean
  order: number
  groupKey: string | null
  bindingKey: string | null
  regexPattern: string | null
  configJson: string
}

export interface ReorderFieldItem {
  fieldId: number
  order: number
}

export interface ReorderFieldsRequest {
  items: ReorderFieldItem[]
}

export type FormSummaryPagedDto = ApiPagedData<FormSummaryDto>
export type FormVersionSummaryPagedDto = ApiPagedData<FormVersionSummaryDto>
