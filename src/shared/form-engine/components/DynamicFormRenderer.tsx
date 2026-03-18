import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  createInitialFormValues,
  mapAdminVersionDetailToSchema,
  mapUserCurrentFormToSchema,
} from '../adapters/formSchemaAdapters'
import type { DynamicFormRendererProps, FormValues } from '../types'
import { validateFieldValue, validateFormValues } from '../validation/validationResolver'
import { FieldFactory } from './FieldFactory'
import './formRenderer.css'

export function DynamicFormRenderer({
  schema,
  mode,
  initialValues,
  submitLabel = 'Submit',
  disabled,
  onValuesChange,
  onSubmit,
}: DynamicFormRendererProps) {
  const orderedFieldNames = useMemo(() => schema.fields.map((field) => field.name), [schema.fields])
  const [values, setValues] = useState<FormValues>(() =>
    createInitialFormValues(schema, initialValues),
  )
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({})
  const [hasSubmitAttempted, setHasSubmitAttempted] = useState(false)

  const groupedFields = useMemo(() => schema.groups, [schema.groups])

  function setFieldValidationError(fieldName: string, error: string | null) {
    setErrors((previousErrors) => {
      if (!error) {
        if (!previousErrors[fieldName]) {
          return previousErrors
        }

        const nextErrors = { ...previousErrors }
        delete nextErrors[fieldName]
        return nextErrors
      }

      if (previousErrors[fieldName] === error) {
        return previousErrors
      }

      return {
        ...previousErrors,
        [fieldName]: error,
      }
    })
  }

  function scrollToFirstInvalidField(validationErrors: Record<string, string>) {
    const firstInvalidFieldName = orderedFieldNames.find(
      (fieldName) => Boolean(validationErrors[fieldName]),
    )

    if (!firstInvalidFieldName) {
      return
    }

    const safeFieldName = firstInvalidFieldName.replace(/"/g, '\\"')
    const fieldElement = document.querySelector<HTMLElement>(
      `[data-field-name="${safeFieldName}"]`,
    )

    if (!fieldElement) {
      return
    }

    fieldElement.scrollIntoView({ behavior: 'smooth', block: 'center' })

    const focusable = fieldElement.querySelector<HTMLElement>(
      'input:not([disabled]),textarea:not([disabled]),select:not([disabled]),button:not([disabled])',
    )
    focusable?.focus()
  }

  function handleFieldChange(fieldName: string, value: FormValues[string]) {
    setValues((previousValues) => {
      const nextValues = { ...previousValues, [fieldName]: value }
      onValuesChange?.(nextValues)

      const shouldValidateField = hasSubmitAttempted || touchedFields[fieldName] === true
      if (shouldValidateField) {
        const field = schema.fields.find((entry) => entry.name === fieldName)
        if (field) {
          const validationError = validateFieldValue(field, nextValues[fieldName])
          setFieldValidationError(fieldName, validationError)
        }
      }

      return nextValues
    })
  }

  function handleFieldBlur(fieldName: string) {
    setTouchedFields((previousTouchedFields) => ({
      ...previousTouchedFields,
      [fieldName]: true,
    }))

    const field = schema.fields.find((entry) => entry.name === fieldName)
    if (!field) {
      return
    }

    const validationError = validateFieldValue(field, values[fieldName])
    setFieldValidationError(fieldName, validationError)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (mode === 'preview') {
      return
    }

    setHasSubmitAttempted(true)
    setTouchedFields((previousTouchedFields) => {
      const nextTouchedFields = { ...previousTouchedFields }
      for (const fieldName of orderedFieldNames) {
        nextTouchedFields[fieldName] = true
      }
      return nextTouchedFields
    })

    const validationErrors = validateFormValues(schema, values)
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      scrollToFirstInvalidField(validationErrors)
      return
    }

    await onSubmit?.(values)
  }

  return (
    <form onSubmit={handleSubmit} className="dynamic-form-root">
      {groupedFields.map((group) => (
        <section key={group.groupKey} className="dynamic-form-group">
          <h3 className="dynamic-form-group-title">
            {group.groupKey === 'default' ? 'General' : group.groupKey}
          </h3>
          <div className="dynamic-form-group-fields">
            {group.fields.map((field) => (
              <FieldFactory
                key={field.id}
                field={field}
                value={values[field.name]}
                error={errors[field.name]}
                mode={mode}
                disabled={disabled}
                onChange={handleFieldChange}
                onBlur={handleFieldBlur}
              />
            ))}
          </div>
        </section>
      ))}

      {mode === 'runtime' ? (
        <button type="submit" className="admin-button admin-button-primary" disabled={disabled}>
          {submitLabel}
        </button>
      ) : null}
    </form>
  )
}

export const formSchemaAdapters = {
  mapAdminVersionDetailToSchema,
  mapUserCurrentFormToSchema,
}
