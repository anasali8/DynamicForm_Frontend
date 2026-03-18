import type { ReactNode } from 'react'
import { FieldType } from '../../types'
import type { FormRendererMode, FormValue, NormalizedField } from '../types'

interface FieldFactoryProps {
  field: NormalizedField
  value: FormValue | undefined
  error?: string
  mode: FormRendererMode
  disabled?: boolean
  onChange: (fieldName: string, value: FormValue) => void
  onBlur: (fieldName: string) => void
}

interface FieldShellProps {
  field: NormalizedField
  error?: string
  children: ReactNode
}

function FieldShell({ field, error, children }: FieldShellProps) {
  return (
    <div
      className={error ? 'dynamic-form-field-shell is-invalid' : 'dynamic-form-field-shell'}
      data-field-name={field.name}
    >
      <label className="dynamic-form-field-label" htmlFor={field.name}>
        {field.label}
      </label>
      {children}
      {error ? (
        <small role="alert" className="dynamic-form-field-error">
          {error}
        </small>
      ) : null}
    </div>
  )
}

function toInputValue(value: FormValue | undefined) {
  if (value === undefined || value === null) {
    return ''
  }

  if (Array.isArray(value)) {
    return value.map((item) => String(item))
  }

  return String(value)
}

function isDisabled(mode: FormRendererMode, disabled?: boolean) {
  return disabled === true || mode === 'preview'
}

export function FieldFactory({
  field,
  value,
  error,
  mode,
  disabled,
  onChange,
  onBlur,
}: FieldFactoryProps) {
  const readOnly = isDisabled(mode, disabled)
  const inputClassName = error
    ? 'dynamic-form-input is-invalid'
    : 'dynamic-form-input'
  const checkboxClassName = error
    ? 'dynamic-form-input dynamic-form-checkbox is-invalid'
    : 'dynamic-form-input dynamic-form-checkbox'

  if (field.type === FieldType.Checkbox) {
    const checked = typeof value === 'boolean' ? value : false
    return (
      <FieldShell field={field} error={error}>
        <label className="dynamic-form-checkbox-row" htmlFor={field.name}>
          <input
            id={field.name}
            className={checkboxClassName}
            type="checkbox"
            checked={checked}
            disabled={readOnly}
            onChange={(event) => onChange(field.name, event.target.checked)}
            onBlur={() => onBlur(field.name)}
          />
          <span>Checked</span>
        </label>
      </FieldShell>
    )
  }

  if (field.type === FieldType.Textarea) {
    return (
      <FieldShell field={field} error={error}>
        <textarea
          id={field.name}
          className={`${inputClassName} dynamic-form-textarea`}
          value={toInputValue(value)}
          disabled={readOnly}
          placeholder={field.constraints.placeholder}
          maxLength={field.constraints.maxLength}
          onChange={(event) => onChange(field.name, event.target.value)}
          onBlur={() => onBlur(field.name)}
        />
      </FieldShell>
    )
  }

  if (
    field.type === FieldType.Select ||
    field.type === FieldType.Radio ||
    field.type === FieldType.MultiSelect
  ) {
    if (field.type === FieldType.Radio) {
      const currentValue = toInputValue(value)
      return (
        <FieldShell field={field} error={error}>
          <div
            role="radiogroup"
            aria-label={field.label}
            className="dynamic-form-radio-group"
          >
            {field.options.map((option, optionIndex) => {
              const optionId = `${field.name}-${optionIndex}`

              return (
                <label key={option.value} className="dynamic-form-radio-item" htmlFor={optionId}>
                <input
                  id={optionId}
                  type="radio"
                  name={field.name}
                  className={`${inputClassName} dynamic-form-radio`}
                  value={option.value}
                  checked={currentValue === option.value}
                  disabled={readOnly}
                  onChange={() => onChange(field.name, option.value)}
                  onBlur={() => onBlur(field.name)}
                />
                {option.label}
              </label>
              )
            })}
          </div>
        </FieldShell>
      )
    }

    const isMulti = field.type === FieldType.MultiSelect
    const currentValue = isMulti
      ? (toInputValue(value) as string[])
      : String(toInputValue(value))

    return (
      <FieldShell field={field} error={error}>
        <select
          id={field.name}
          className={`${inputClassName} dynamic-form-select`}
          multiple={isMulti}
          value={currentValue}
          disabled={readOnly}
          onChange={(event) => {
            if (isMulti) {
              const selected = [...event.target.selectedOptions].map(
                (option) => option.value,
              )
              onChange(field.name, selected)
              return
            }

            onChange(field.name, event.target.value)
          }}
          onBlur={() => onBlur(field.name)}
        >
          {!isMulti ? <option value="">Select...</option> : null}
          {field.options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </FieldShell>
    )
  }

  const textInputType =
    field.type === FieldType.Number
      ? 'number'
      : field.type === FieldType.Date
        ? 'date'
        : field.type === FieldType.Email
          ? 'email'
          : field.type === FieldType.Phone
            ? 'tel'
            : 'text'

  return (
    <FieldShell field={field} error={error}>
      <input
        id={field.name}
        className={inputClassName}
        type={textInputType}
        value={toInputValue(value)}
        disabled={readOnly}
        placeholder={field.constraints.placeholder}
        min={field.constraints.min ?? field.constraints.minValue}
        max={field.constraints.max ?? field.constraints.maxValue}
        onChange={(event) => {
          if (field.type === FieldType.Number) {
            const raw = event.target.value
            onChange(field.name, raw === '' ? '' : Number(raw))
            return
          }

          onChange(field.name, event.target.value)
        }}
        onBlur={() => onBlur(field.name)}
      />
    </FieldShell>
  )
}
