import { FieldType } from '../../types'
import type {
  FormValidationErrors,
  FormValue,
  FormValues,
  NormalizedField,
  NormalizedFormSchema,
} from '../types'

function isEmptyValue(value: FormValue | undefined) {
  if (value === undefined || value === null) {
    return true
  }

  if (typeof value === 'string') {
    return value.trim().length === 0
  }

  if (Array.isArray(value)) {
    return value.length === 0
  }

  return false
}

function toNumber(value: FormValue | undefined) {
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

function toTimestamp(value: FormValue | undefined) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    return undefined
  }

  const parsed = Date.parse(value)
  if (Number.isNaN(parsed)) {
    return undefined
  }

  return parsed
}

function validateOption(field: NormalizedField, value: FormValue | undefined) {
  if (field.options.length === 0) {
    return null
  }

  const optionValues = new Set(field.options.map((option) => option.value))

  if (field.type === FieldType.MultiSelect) {
    if (!Array.isArray(value)) {
      return 'Expected an array value.'
    }

    const hasInvalidValue = value.some((item) => !optionValues.has(String(item)))
    return hasInvalidValue ? 'One or more selected values are invalid.' : null
  }

  if (Array.isArray(value)) {
    return 'Expected a scalar value.'
  }

  if (value === '' || value === null || value === undefined) {
    return null
  }

  return optionValues.has(String(value)) ? null : 'Selected value is invalid.'
}

export function validateFieldValue(
  field: NormalizedField,
  value: FormValue | undefined,
): string | null {
  if (field.type === FieldType.Checkbox && field.isRequired && value !== true) {
    return 'This checkbox must be checked.'
  }

  if (field.isRequired && isEmptyValue(value)) {
    return 'This field is required.'
  }

  if (isEmptyValue(value)) {
    return null
  }

  if (field.regexPattern && typeof value === 'string') {
    try {
      const regex = new RegExp(field.regexPattern)
      if (!regex.test(value)) {
        return 'Value does not match the required format.'
      }
    } catch {
      return 'Invalid field regex configuration.'
    }
  }

  if (
    field.type === FieldType.Email &&
    typeof value === 'string' &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  ) {
    return 'Enter a valid email address.'
  }

  if (
    field.type === FieldType.Phone &&
    typeof value === 'string' &&
    !/^\+?[0-9\s()-]{7,20}$/.test(value)
  ) {
    return 'Enter a valid phone number.'
  }

  if (field.type === FieldType.Checkbox && typeof value !== 'boolean') {
    return 'Expected a boolean value.'
  }

  if (field.type === FieldType.MultiSelect && !Array.isArray(value)) {
    return 'Expected an array value.'
  }

  if (field.type === FieldType.Number) {
    const numericValue = toNumber(value)
    if (numericValue === undefined) {
      return 'Expected a numeric value.'
    }

    const min = field.constraints.minValue ?? field.constraints.min
    const max = field.constraints.maxValue ?? field.constraints.max

    if (min !== undefined && numericValue < min) {
      return `Value must be at least ${min}.`
    }

    if (max !== undefined && numericValue > max) {
      return `Value must be at most ${max}.`
    }
  }

  if (field.type === FieldType.Date) {
    const valueTimestamp = toTimestamp(value)
    if (valueTimestamp === undefined) {
      return 'Expected a valid date string.'
    }

    const minTimestamp = toTimestamp(field.constraints.minDate)
    const maxTimestamp = toTimestamp(field.constraints.maxDate)

    if (minTimestamp !== undefined && valueTimestamp < minTimestamp) {
      return `Date must be on or after ${field.constraints.minDate}.`
    }

    if (maxTimestamp !== undefined && valueTimestamp > maxTimestamp) {
      return `Date must be on or before ${field.constraints.maxDate}.`
    }
  }

  const optionError = validateOption(field, value)
  if (optionError) {
    return optionError
  }

  return null
}

export function validateFormValues(
  schema: NormalizedFormSchema,
  values: FormValues,
): FormValidationErrors {
  const errors: FormValidationErrors = {}

  for (const field of schema.fields) {
    const fieldError = validateFieldValue(field, values[field.name])
    if (fieldError) {
      errors[field.name] = fieldError
    }
  }

  return errors
}
