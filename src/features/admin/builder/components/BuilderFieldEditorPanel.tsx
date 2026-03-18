import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { FieldType, OptionsMode } from '../../../../shared/types'
import type { FormFieldDto, UpdateFieldRequest } from '../../../../shared/types'

interface StaticOptionDraft {
  value: string
  label: string
  order: number
  parentValue: string | null
}

export interface BuilderFieldUpdatePayload extends UpdateFieldRequest {
  fieldId: number
}

interface BuilderFieldEditorPanelProps {
  field: FormFieldDto | null
  editable: boolean
  isSaving: boolean
  isDeleting: boolean
  onSave: (payload: BuilderFieldUpdatePayload) => void
  onDelete: (fieldId: number) => void
}

interface FieldDraft {
  fieldId: number
  label: string
  name: string
  type: number
  isRequired: boolean
  order: number
  groupKey: string
  bindingKey: string
  regexPattern: string
  configJson: string
}

const fieldTypeOptions = [
  { value: FieldType.Text, label: 'Text' },
  { value: FieldType.Number, label: 'Number' },
  { value: FieldType.Date, label: 'Date' },
  { value: FieldType.Select, label: 'Select' },
  { value: FieldType.MultiSelect, label: 'MultiSelect' },
  { value: FieldType.Checkbox, label: 'Checkbox' },
  { value: FieldType.Radio, label: 'Radio' },
  { value: FieldType.Textarea, label: 'Textarea' },
  { value: FieldType.Email, label: 'Email' },
  { value: FieldType.Phone, label: 'Phone' },
]

function normalizeJson(json: string) {
  if (json.trim().length === 0) {
    return '{}'
  }

  try {
    const parsed = JSON.parse(json) as unknown
    return JSON.stringify(parsed, null, 2)
  } catch {
    return json
  }
}

function parseConfigObject(rawConfig: string) {
  try {
    const parsed = JSON.parse(rawConfig) as unknown
    if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>
    }
  } catch {
    return null
  }

  return null
}

function buildDraft(field: FormFieldDto): FieldDraft {
  return {
    fieldId: field.id,
    label: field.label,
    name: field.name,
    type: field.type,
    isRequired: field.isRequired,
    order: field.order,
    groupKey: field.groupKey ?? '',
    bindingKey: field.bindingKey ?? '',
    regexPattern: field.regexPattern ?? '',
    configJson: normalizeJson(field.configJson),
  }
}

function getOptionsMode(config: Record<string, unknown> | null) {
  if (!config) {
    return 'none'
  }

  const rawMode = config.optionsMode
  if (rawMode === OptionsMode.Static || rawMode === 'static' || rawMode === '1') {
    return 'static'
  }

  if (rawMode === OptionsMode.Lookup || rawMode === 'lookup' || rawMode === '2') {
    return 'lookup'
  }

  return 'none'
}

function getStaticOptions(config: Record<string, unknown> | null): StaticOptionDraft[] {
  if (!config) {
    return []
  }

  const rawOptions = config.options ?? config.items
  if (!Array.isArray(rawOptions)) {
    return []
  }

  return rawOptions
    .map((item) => {
      if (typeof item !== 'object' || item === null) {
        return null
      }

      const option = item as Record<string, unknown>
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
        parentValue: parentValue === undefined || parentValue === null ? null : String(parentValue),
      } satisfies StaticOptionDraft
    })
    .filter((item): item is StaticOptionDraft => item !== null)
    .sort((a, b) => a.order - b.order)
}

function isOptionsField(type: number) {
  return type === FieldType.Select || type === FieldType.MultiSelect || type === FieldType.Radio
}

function isNumberField(type: number) {
  return type === FieldType.Number
}

function isDateField(type: number) {
  return type === FieldType.Date
}

function toNumericInputValue(value: unknown): string {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value)
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    return value
  }

  return ''
}

function toStringInputValue(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

export function BuilderFieldEditorPanel({
  field,
  editable,
  isSaving,
  isDeleting,
  onSave,
  onDelete,
}: BuilderFieldEditorPanelProps) {
  const [draft, setDraft] = useState<FieldDraft | null>(null)

  useEffect(() => {
    if (!field) {
      setDraft(null)
      return
    }

    setDraft(buildDraft(field))
  }, [field])

  const parsedConfig = useMemo(() => {
    if (!draft) {
      return null
    }

    return parseConfigObject(draft.configJson)
  }, [draft])

  const optionsMode = useMemo(() => getOptionsMode(parsedConfig), [parsedConfig])
  const staticOptions = useMemo(() => getStaticOptions(parsedConfig), [parsedConfig])

  if (!field || !draft) {
    return (
      <section className="builder-pane">
        <h2>Field Editor</h2>
        <p className="admin-empty">Select a field from the list to edit.</p>
      </section>
    )
  }

  function withConfig(mutator: (config: Record<string, unknown>) => void) {
    if (!draft) {
      return
    }

    const baseConfig = parseConfigObject(draft.configJson) ?? {}
    mutator(baseConfig)
    setDraft((previousDraft) => {
      if (!previousDraft) {
        return previousDraft
      }

      return {
        ...previousDraft,
        configJson: JSON.stringify(baseConfig, null, 2),
      }
    })
  }

  function setOptionsMode(mode: 'none' | 'static' | 'lookup') {
    withConfig((config) => {
      if (mode === 'none') {
        delete config.optionsMode
        delete config.lookupKey
        delete config.activeOnly
        delete config.options
        delete config.items
        return
      }

      if (mode === 'static') {
        config.optionsMode = 'static'
        if (!Array.isArray(config.options)) {
          config.options = []
        }
        delete config.lookupKey
        delete config.activeOnly
        return
      }

      config.optionsMode = 'lookup'
      config.lookupKey = typeof config.lookupKey === 'string' ? config.lookupKey : ''
      config.activeOnly = typeof config.activeOnly === 'boolean' ? config.activeOnly : true
      delete config.options
      delete config.items
    })
  }

  function setStaticOptions(options: StaticOptionDraft[]) {
    withConfig((config) => {
      config.optionsMode = 'static'
      config.options = options.map((option) => ({
        value: option.value,
        label: option.label,
        order: option.order,
        parentValue: option.parentValue,
      }))
      delete config.lookupKey
      delete config.activeOnly
    })
  }

  function addStaticOption() {
    const nextOrder =
      staticOptions.length > 0
        ? Math.max(...staticOptions.map((option) => option.order)) + 1
        : 1

    setStaticOptions([
      ...staticOptions,
      {
        value: '',
        label: '',
        order: nextOrder,
        parentValue: null,
      },
    ])
  }

  function updateStaticOption(
    index: number,
    fieldName: keyof StaticOptionDraft,
    value: string,
  ) {
    const updated = staticOptions.map((option, optionIndex) => {
      if (optionIndex !== index) {
        return option
      }

      if (fieldName === 'order') {
        const parsedOrder = Number(value)
        return {
          ...option,
          order: Number.isFinite(parsedOrder) ? parsedOrder : option.order,
        }
      }

      if (fieldName === 'parentValue') {
        return {
          ...option,
          parentValue: value.trim().length === 0 ? null : value,
        }
      }

      return {
        ...option,
        [fieldName]: value,
      }
    })

    setStaticOptions(updated)
  }

  function removeStaticOption(index: number) {
    const updated = staticOptions.filter((_, optionIndex) => optionIndex !== index)
    setStaticOptions(updated)
  }

  function setLookupInput(fieldName: 'lookupKey' | 'activeOnly', value: string | boolean) {
    withConfig((config) => {
      config.optionsMode = 'lookup'
      config.lookupKey =
        fieldName === 'lookupKey'
          ? String(value)
          : typeof config.lookupKey === 'string'
            ? config.lookupKey
            : ''
      config.activeOnly =
        fieldName === 'activeOnly'
          ? Boolean(value)
          : typeof config.activeOnly === 'boolean'
            ? config.activeOnly
            : true
      delete config.options
      delete config.items
    })
  }

  function setMinMaxValue(fieldName: 'min' | 'max' | 'minDate' | 'maxDate', value: string) {
    withConfig((config) => {
      if (value.trim().length === 0) {
        delete config[fieldName]
        return
      }

      if (fieldName === 'min' || fieldName === 'max') {
        const parsed = Number(value)
        if (Number.isFinite(parsed)) {
          config[fieldName] = parsed
        }
        return
      }

      config[fieldName] = value
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!draft) {
      return
    }

    const parsedOrder = Number(draft.order)
    if (!Number.isFinite(parsedOrder) || parsedOrder <= 0) {
      return
    }

    onSave({
      fieldId: draft.fieldId,
      type: draft.type,
      label: draft.label.trim(),
      name: draft.name.trim(),
      isRequired: draft.isRequired,
      order: parsedOrder,
      groupKey: draft.groupKey.trim().length > 0 ? draft.groupKey.trim() : null,
      bindingKey: draft.bindingKey.trim().length > 0 ? draft.bindingKey.trim() : null,
      regexPattern: draft.regexPattern.trim().length > 0 ? draft.regexPattern.trim() : null,
      configJson: draft.configJson,
    })
  }

  return (
    <section className="builder-pane">
      <header className="builder-pane-header">
        <h2>Field Editor</h2>
        <button
          type="button"
          className="admin-button admin-button-danger"
          onClick={() => onDelete(field.id)}
          disabled={!editable || isDeleting}
        >
          {isDeleting ? 'Deleting...' : 'Delete Field'}
        </button>
      </header>

      <form className="builder-editor-form" onSubmit={handleSubmit}>
        <div className="builder-editor-grid">
          <label className="admin-form-field">
            <span>Label</span>
            <input
              value={draft.label}
              onChange={(event) =>
                setDraft((previousDraft) =>
                  previousDraft
                    ? {
                        ...previousDraft,
                        label: event.target.value,
                      }
                    : previousDraft,
                )
              }
              disabled={!editable}
            />
          </label>

          <label className="admin-form-field">
            <span>Name</span>
            <input
              value={draft.name}
              onChange={(event) =>
                setDraft((previousDraft) =>
                  previousDraft
                    ? {
                        ...previousDraft,
                        name: event.target.value,
                      }
                    : previousDraft,
                )
              }
              disabled={!editable}
            />
          </label>

          <label className="admin-form-field">
            <span>Type</span>
            <select
              value={draft.type}
              onChange={(event) =>
                setDraft((previousDraft) =>
                  previousDraft
                    ? {
                        ...previousDraft,
                        type: Number(event.target.value),
                      }
                    : previousDraft,
                )
              }
              disabled={!editable}
            >
              {fieldTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="admin-form-field">
            <span>Order</span>
            <input
              type="number"
              min={1}
              value={draft.order}
              onChange={(event) =>
                setDraft((previousDraft) =>
                  previousDraft
                    ? {
                        ...previousDraft,
                        order: Number(event.target.value),
                      }
                    : previousDraft,
                )
              }
              disabled={!editable}
            />
          </label>

          <label className="admin-form-field builder-inline-checkbox">
            <input
              type="checkbox"
              checked={draft.isRequired}
              onChange={(event) =>
                setDraft((previousDraft) =>
                  previousDraft
                    ? {
                        ...previousDraft,
                        isRequired: event.target.checked,
                      }
                    : previousDraft,
                )
              }
              disabled={!editable}
            />
            <span>Required</span>
          </label>

          <label className="admin-form-field">
            <span>Group Key</span>
            <input
              value={draft.groupKey}
              onChange={(event) =>
                setDraft((previousDraft) =>
                  previousDraft
                    ? {
                        ...previousDraft,
                        groupKey: event.target.value,
                      }
                    : previousDraft,
                )
              }
              disabled={!editable}
            />
          </label>

          <label className="admin-form-field">
            <span>Binding Key</span>
            <input
              value={draft.bindingKey}
              onChange={(event) =>
                setDraft((previousDraft) =>
                  previousDraft
                    ? {
                        ...previousDraft,
                        bindingKey: event.target.value,
                      }
                    : previousDraft,
                )
              }
              disabled={!editable}
            />
          </label>

          <label className="admin-form-field">
            <span>Regex Pattern</span>
            <input
              value={draft.regexPattern}
              onChange={(event) =>
                setDraft((previousDraft) =>
                  previousDraft
                    ? {
                        ...previousDraft,
                        regexPattern: event.target.value,
                      }
                    : previousDraft,
                )
              }
              disabled={!editable}
            />
          </label>
        </div>

        {isOptionsField(draft.type) ? (
          <section className="builder-config-section">
            <h3>Options Configuration</h3>
            <label className="admin-form-field">
              <span>Options Mode</span>
              <select
                value={optionsMode}
                onChange={(event) => setOptionsMode(event.target.value as 'none' | 'static' | 'lookup')}
                disabled={!editable}
              >
                <option value="none">None</option>
                <option value="static">Static</option>
                <option value="lookup">Lookup</option>
              </select>
            </label>

            {optionsMode === 'static' ? (
              <div className="builder-options-block">
                <header className="builder-options-header">
                  <h4>Static Options</h4>
                  <button
                    type="button"
                    className="admin-button admin-button-ghost"
                    onClick={addStaticOption}
                    disabled={!editable}
                  >
                    Add Option
                  </button>
                </header>

                {staticOptions.length === 0 ? (
                  <p className="admin-empty">No static options defined.</p>
                ) : (
                  <div className="builder-options-list">
                    {staticOptions.map((option, index) => (
                      <div key={`${option.value}-${index}`} className="builder-option-row">
                        <input
                          placeholder="Value"
                          value={option.value}
                          onChange={(event) =>
                            updateStaticOption(index, 'value', event.target.value)
                          }
                          disabled={!editable}
                        />
                        <input
                          placeholder="Label"
                          value={option.label}
                          onChange={(event) =>
                            updateStaticOption(index, 'label', event.target.value)
                          }
                          disabled={!editable}
                        />
                        <input
                          type="number"
                          min={1}
                          placeholder="Order"
                          value={option.order}
                          onChange={(event) =>
                            updateStaticOption(index, 'order', event.target.value)
                          }
                          disabled={!editable}
                        />
                        <input
                          placeholder="Parent Value"
                          value={option.parentValue ?? ''}
                          onChange={(event) =>
                            updateStaticOption(index, 'parentValue', event.target.value)
                          }
                          disabled={!editable}
                        />
                        <button
                          type="button"
                          className="admin-button admin-button-danger"
                          onClick={() => removeStaticOption(index)}
                          disabled={!editable}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            {optionsMode === 'lookup' ? (
              <div className="builder-options-block">
                <label className="admin-form-field">
                  <span>Lookup Key</span>
                  <input
                    value={toStringInputValue(parsedConfig?.lookupKey)}
                    onChange={(event) => setLookupInput('lookupKey', event.target.value)}
                    disabled={!editable}
                  />
                </label>

                <label className="admin-form-field builder-inline-checkbox">
                  <input
                    type="checkbox"
                    checked={Boolean(parsedConfig?.activeOnly ?? true)}
                    onChange={(event) => setLookupInput('activeOnly', event.target.checked)}
                    disabled={!editable}
                  />
                  <span>Active Only</span>
                </label>
              </div>
            ) : null}
          </section>
        ) : null}

        {isNumberField(draft.type) ? (
          <section className="builder-config-section">
            <h3>Number Constraints</h3>
            <div className="builder-editor-grid">
              <label className="admin-form-field">
                <span>Min</span>
                <input
                  type="number"
                  value={toNumericInputValue(parsedConfig?.min)}
                  onChange={(event) => setMinMaxValue('min', event.target.value)}
                  disabled={!editable}
                />
              </label>

              <label className="admin-form-field">
                <span>Max</span>
                <input
                  type="number"
                  value={toNumericInputValue(parsedConfig?.max)}
                  onChange={(event) => setMinMaxValue('max', event.target.value)}
                  disabled={!editable}
                />
              </label>
            </div>
          </section>
        ) : null}

        {isDateField(draft.type) ? (
          <section className="builder-config-section">
            <h3>Date Constraints</h3>
            <div className="builder-editor-grid">
              <label className="admin-form-field">
                <span>Min Date</span>
                <input
                  type="date"
                  value={toStringInputValue(parsedConfig?.minDate)}
                  onChange={(event) => setMinMaxValue('minDate', event.target.value)}
                  disabled={!editable}
                />
              </label>

              <label className="admin-form-field">
                <span>Max Date</span>
                <input
                  type="date"
                  value={toStringInputValue(parsedConfig?.maxDate)}
                  onChange={(event) => setMinMaxValue('maxDate', event.target.value)}
                  disabled={!editable}
                />
              </label>
            </div>
          </section>
        ) : null}

        <section className="builder-config-section">
          <h3>Raw configJson</h3>
          <textarea
            className="builder-config-json"
            value={draft.configJson}
            onChange={(event) =>
              setDraft((previousDraft) =>
                previousDraft
                  ? {
                      ...previousDraft,
                      configJson: event.target.value,
                    }
                  : previousDraft,
              )
            }
            disabled={!editable}
            rows={10}
          />
          {parsedConfig === null ? (
            <p className="admin-error">Invalid JSON. Fix format before saving.</p>
          ) : null}
        </section>

        <footer className="builder-editor-actions">
          <button
            type="button"
            className="admin-button admin-button-ghost"
            onClick={() => setDraft(buildDraft(field))}
            disabled={isSaving}
          >
            Reset
          </button>
          <button
            type="submit"
            className="admin-button admin-button-primary"
            disabled={!editable || isSaving}
          >
            {isSaving ? 'Saving...' : 'Save Field'}
          </button>
        </footer>
      </form>
    </section>
  )
}
