import { FieldType } from '../../../../shared/types'
import type { FormFieldDto } from '../../../../shared/types'

interface BuilderFieldListProps {
  fields: FormFieldDto[]
  selectedFieldId: number | null
  orderedFieldIds: number[]
  editable: boolean
  isReorderDirty: boolean
  isReordering: boolean
  onAddField: () => void
  onSelectField: (fieldId: number) => void
  onMoveUp: (fieldId: number) => void
  onMoveDown: (fieldId: number) => void
  onResetOrder: () => void
  onSaveOrder: () => void
}

const fieldTypeLabels: Record<number, string> = {
  [FieldType.Text]: 'Text',
  [FieldType.Number]: 'Number',
  [FieldType.Date]: 'Date',
  [FieldType.Select]: 'Select',
  [FieldType.MultiSelect]: 'MultiSelect',
  [FieldType.Checkbox]: 'Checkbox',
  [FieldType.Radio]: 'Radio',
  [FieldType.Textarea]: 'Textarea',
  [FieldType.Email]: 'Email',
  [FieldType.Phone]: 'Phone',
}

export function BuilderFieldList({
  fields,
  selectedFieldId,
  orderedFieldIds,
  editable,
  isReorderDirty,
  isReordering,
  onAddField,
  onSelectField,
  onMoveUp,
  onMoveDown,
  onResetOrder,
  onSaveOrder,
}: BuilderFieldListProps) {
  const fieldById = new Map(fields.map((field) => [field.id, field]))
  const orderedFields = orderedFieldIds
    .map((fieldId) => fieldById.get(fieldId))
    .filter((field): field is FormFieldDto => Boolean(field))

  return (
    <section className="builder-pane">
      <header className="builder-pane-header">
        <h2>Fields</h2>
        <button
          type="button"
          className="admin-button admin-button-primary"
          onClick={onAddField}
          disabled={!editable}
        >
          Add Field
        </button>
      </header>

      {orderedFields.length === 0 ? (
        <p className="admin-empty">No fields in this version yet.</p>
      ) : (
        <ul className="builder-field-list">
          {orderedFields.map((field, index) => {
            const isSelected = selectedFieldId === field.id

            return (
              <li
                key={field.id}
                className={isSelected ? 'builder-field-item selected' : 'builder-field-item'}
              >
                <button
                  type="button"
                  className="builder-field-item-main"
                  onClick={() => onSelectField(field.id)}
                >
                  <span className="builder-field-label">{field.label}</span>
                  <span className="builder-field-meta">
                    <span className="numeric">{field.name}</span>
                    <span>{fieldTypeLabels[field.type] ?? `Type ${field.type}`}</span>
                    <span>Order {field.order}</span>
                  </span>
                </button>

                <div className="builder-field-actions">
                  <button
                    type="button"
                    className="admin-button admin-button-ghost"
                    onClick={() => onMoveUp(field.id)}
                    disabled={!editable || index === 0}
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    className="admin-button admin-button-ghost"
                    onClick={() => onMoveDown(field.id)}
                    disabled={!editable || index === orderedFields.length - 1}
                  >
                    Down
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <footer className="builder-order-actions">
        <button
          type="button"
          className="admin-button admin-button-ghost"
          onClick={onResetOrder}
          disabled={!editable || !isReorderDirty || isReordering}
        >
          Reset Order
        </button>
        <button
          type="button"
          className="admin-button admin-button-primary"
          onClick={onSaveOrder}
          disabled={!editable || !isReorderDirty || isReordering}
        >
          {isReordering ? 'Saving...' : 'Save Order'}
        </button>
      </footer>
    </section>
  )
}
