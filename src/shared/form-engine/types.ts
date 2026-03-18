import type { FieldType, FormVersionStatus, OptionsMode } from '../types'

export type FormRendererMode = 'preview' | 'runtime'

export type FieldScalarValue = string | number | boolean | null
export type FormValue = FieldScalarValue | FieldScalarValue[]
export type FormValues = Record<string, FormValue>
export type FormValidationErrors = Record<string, string>

export interface NormalizedOption {
  value: string
  label: string
  order: number
  parentValue: string | null
}

export interface NormalizedFieldConstraints {
  min?: number
  max?: number
  minValue?: number
  maxValue?: number
  minDate?: string
  maxDate?: string
  maxLength?: number
  placeholder?: string
  activeOnly?: boolean
  lookupKey?: string
  defaultValue?: boolean
}

export interface NormalizedField {
  id: number
  formVersionId: number
  type: FieldType
  label: string
  name: string
  isRequired: boolean
  order: number
  groupKey: string | null
  bindingKey: string | null
  regexPattern: string | null
  optionsMode: OptionsMode | null
  options: NormalizedOption[]
  constraints: NormalizedFieldConstraints
  config: Record<string, unknown>
}

export interface NormalizedGroup {
  groupKey: string
  fields: NormalizedField[]
}

export interface NormalizedFormSchema {
  formId: number
  formName: string
  formCode: string | null
  versionId: number
  versionNumber: number
  status: FormVersionStatus
  isCurrent: boolean
  publishedAt: string | null
  fields: NormalizedField[]
  groups: NormalizedGroup[]
}

export interface DynamicFormRendererProps {
  schema: NormalizedFormSchema
  mode: FormRendererMode
  initialValues?: Partial<FormValues>
  submitLabel?: string
  disabled?: boolean
  onValuesChange?: (values: FormValues) => void
  onSubmit?: (submissionData: FormValues) => void | Promise<void>
}
