import { FieldType, FormVersionStatus, OptionsMode } from '../../types'
import type {
  FieldType as FieldTypeValue,
  FormVersionStatus as FormVersionStatusValue,
  OptionsMode as OptionsModeValue,
  FieldOptionDto,
  FormFieldDto,
  FormVersionDetailDto,
  UserCurrentFormDto,
} from '../../types'
import type {
  FormValues,
  NormalizedField,
  NormalizedFieldConstraints,
  NormalizedFormSchema,
  NormalizedGroup,
  NormalizedOption,
} from '../types'

interface ParsedConfigResult {
  config: Record<string, unknown>
  optionsMode: OptionsModeValue | null
}

function parseConfigJson(configJson: string): ParsedConfigResult {
  if (configJson.trim().length === 0) {
    return { config: {}, optionsMode: null }
  }

  try {
    const parsed = JSON.parse(configJson) as unknown
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return { config: {}, optionsMode: null }
    }

    const parsedRecord = parsed as Record<string, unknown>
    const rawOptionsMode = parsedRecord.optionsMode
    return {
      config: parsedRecord,
      optionsMode: normalizeOptionsMode(rawOptionsMode),
    }
  } catch {
    return { config: {}, optionsMode: null }
  }
}

function normalizeOptionsMode(rawMode: unknown): OptionsModeValue | null {
  if (typeof rawMode === 'number') {
    if (rawMode === OptionsMode.Static || rawMode === OptionsMode.Lookup) {
      return rawMode
    }
    return null
  }

  if (typeof rawMode === 'string') {
    const normalized = rawMode.trim().toLowerCase()

    if (normalized === 'static') {
      return OptionsMode.Static
    }

    if (normalized === 'lookup') {
      return OptionsMode.Lookup
    }

    const asNumber = Number(normalized)
    if (asNumber === OptionsMode.Static || asNumber === OptionsMode.Lookup) {
      return asNumber
    }
  }

  return null
}

function normalizeFieldType(rawType: number): FieldTypeValue {
  const allowedValues = Object.values(FieldType) as number[]
  if (allowedValues.includes(rawType)) {
    return rawType as FieldTypeValue
  }

  return FieldType.Text
}

function normalizeFormStatus(rawStatus: number): FormVersionStatusValue {
  const allowedValues = Object.values(FormVersionStatus) as number[]
  if (allowedValues.includes(rawStatus)) {
    return rawStatus as FormVersionStatusValue
  }

  return FormVersionStatus.Draft
}

function normalizeResolvedOptionsMode(
  rawMode: OptionsModeValue | null,
): OptionsModeValue | null {
  if (rawMode === OptionsMode.Static || rawMode === OptionsMode.Lookup) {
    return rawMode
  }

  return null
}

function parseNumberValue(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) {
      return parsed
    }
  }

  return undefined
}

function parseBooleanValue(value: unknown): boolean | undefined {
  if (typeof value === 'boolean') {
    return value
  }

  return undefined
}

function parseStringValue(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim().length > 0) {
    return value
  }

  return undefined
}

function normalizeOptions(options: FieldOptionDto[] | undefined): NormalizedOption[] {
  if (!Array.isArray(options)) {
    return []
  }

  return [...options]
    .sort((a, b) => a.order - b.order)
    .map((option) => ({
      value: option.value,
      label: option.label,
      order: option.order,
      parentValue: option.parentValue,
    }))
}

function normalizeOptionsFromConfig(config: Record<string, unknown>): NormalizedOption[] {
  const configOptions = config.options ?? config.items
  if (!Array.isArray(configOptions)) {
    return []
  }

  const normalized = configOptions
    .map((rawOption) => {
      if (typeof rawOption !== 'object' || rawOption === null) {
        return null
      }

      const option = rawOption as Record<string, unknown>
      const value = option.value
      const label = option.label
      const order = option.order
      const parentValue = option.parentValue

      if (value === undefined || label === undefined) {
        return null
      }

      return {
        value: String(value),
        label: String(label),
        order:
          typeof order === 'number' && Number.isFinite(order)
            ? order
            : Number.MAX_SAFE_INTEGER,
        parentValue: parentValue === null || parentValue === undefined ? null : String(parentValue),
      } satisfies NormalizedOption
    })
    .filter((option): option is NormalizedOption => option !== null)

  return normalized.sort((a, b) => a.order - b.order)
}

function resolveOptionsMode(
  field: FormFieldDto,
  parsedOptionsMode: OptionsModeValue | null,
): OptionsModeValue | null {
  if (field.optionsMode === OptionsMode.Static || field.optionsMode === OptionsMode.Lookup) {
    return field.optionsMode
  }

  return parsedOptionsMode
}

function buildConstraints(config: Record<string, unknown>): NormalizedFieldConstraints {
  return {
    min: parseNumberValue(config.min),
    max: parseNumberValue(config.max),
    minValue: parseNumberValue(config.minValue),
    maxValue: parseNumberValue(config.maxValue),
    minDate: parseStringValue(config.minDate),
    maxDate: parseStringValue(config.maxDate),
    maxLength: parseNumberValue(config.maxLength),
    placeholder: parseStringValue(config.placeholder),
    activeOnly: parseBooleanValue(config.activeOnly),
    lookupKey: parseStringValue(config.lookupKey),
    defaultValue: parseBooleanValue(config.defaultValue),
  }
}

function normalizeField(field: FormFieldDto): NormalizedField {
  const parsedConfig = parseConfigJson(field.configJson)
  const optionsMode = normalizeResolvedOptionsMode(
    resolveOptionsMode(field, parsedConfig.optionsMode),
  )

  const apiOptions = normalizeOptions(field.options)
  const staticConfigOptions = normalizeOptionsFromConfig(parsedConfig.config)

  return {
    id: field.id,
    formVersionId: field.formVersionId,
    type: normalizeFieldType(field.type),
    label: field.label,
    name: field.name,
    isRequired: field.isRequired,
    order: field.order,
    groupKey: field.groupKey,
    bindingKey: field.bindingKey,
    regexPattern: field.regexPattern,
    optionsMode,
    options: apiOptions.length > 0 ? apiOptions : staticConfigOptions,
    constraints: buildConstraints(parsedConfig.config),
    config: parsedConfig.config,
  }
}

function toNormalizedGroups(fields: NormalizedField[]): NormalizedGroup[] {
  const groupMap = new Map<string, NormalizedField[]>()

  for (const field of fields) {
    const groupKey = field.groupKey && field.groupKey.trim().length > 0 ? field.groupKey : 'default'
    const groupFields = groupMap.get(groupKey)
    if (groupFields) {
      groupFields.push(field)
    } else {
      groupMap.set(groupKey, [field])
    }
  }

  return [...groupMap.entries()].map(([groupKey, groupFields]) => ({
    groupKey,
    fields: [...groupFields].sort((a, b) => a.order - b.order),
  }))
}

function normalizeFields(fields: FormFieldDto[]) {
  return [...fields].map(normalizeField).sort((a, b) => a.order - b.order)
}

export interface AdminVersionAdapterContext {
  formName: string
  formCode?: string | null
}

export function mapAdminVersionDetailToSchema(
  version: FormVersionDetailDto,
  context: AdminVersionAdapterContext,
): NormalizedFormSchema {
  const fields = normalizeFields(version.fields)
  const groups = toNormalizedGroups(fields)

  return {
    formId: version.formId,
    formName: context.formName,
    formCode: context.formCode ?? null,
    versionId: version.id,
    versionNumber: version.versionNumber,
    status: normalizeFormStatus(version.status),
    isCurrent: version.isCurrent,
    publishedAt: version.publishedAt,
    fields,
    groups,
  }
}

export function mapUserCurrentFormToSchema(currentForm: UserCurrentFormDto): NormalizedFormSchema {
  const version = currentForm.currentPublishedVersion
  const fields = normalizeFields(version.fields)
  const groups = toNormalizedGroups(fields)

  return {
    formId: currentForm.formId,
    formName: currentForm.formName,
    formCode: currentForm.formCode,
    versionId: version.id,
    versionNumber: version.versionNumber,
    status: normalizeFormStatus(version.status),
    isCurrent: version.isCurrent,
    publishedAt: version.publishedAt,
    fields,
    groups,
  }
}

export function createInitialFormValues(
  schema: NormalizedFormSchema,
  initialValues: Partial<FormValues> = {},
): FormValues {
  const values: FormValues = {}

  for (const field of schema.fields) {
    const providedValue = initialValues[field.name]
    if (providedValue !== undefined) {
      values[field.name] = providedValue
      continue
    }

    if (field.type === FieldType.Checkbox) {
      values[field.name] = field.constraints.defaultValue ?? false
      continue
    }

    if (field.type === FieldType.MultiSelect) {
      values[field.name] = []
      continue
    }

    values[field.name] = ''
  }

  return values
}
