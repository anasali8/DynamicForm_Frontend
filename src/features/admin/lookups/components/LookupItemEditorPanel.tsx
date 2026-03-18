import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { LookupItemDto, UpdateLookupItemRequest } from '../../../../shared/types'

interface LookupItemEditorPanelProps {
  selectedItem: LookupItemDto | null
  editable: boolean
  isSaving: boolean
  onSave: (itemId: number, payload: UpdateLookupItemRequest) => void
}

interface ItemDraft {
  label: string
  order: number
  parentValue: string
}

function buildDraft(item: LookupItemDto): ItemDraft {
  return {
    label: item.label,
    order: item.order,
    parentValue: item.parentValue ?? '',
  }
}

export function LookupItemEditorPanel({
  selectedItem,
  editable,
  isSaving,
  onSave,
}: LookupItemEditorPanelProps) {
  const [draft, setDraft] = useState<ItemDraft | null>(null)

  useEffect(() => {
    if (!selectedItem) {
      setDraft(null)
      return
    }

    setDraft(buildDraft(selectedItem))
  }, [selectedItem])

  if (!selectedItem || !draft) {
    return (
      <section className="builder-pane">
        <h2>Item Editor</h2>
        <p className="admin-empty">Select an item to edit label/order/parent value.</p>
      </section>
    )
  }

  const activeItem = selectedItem
  const activeDraft = draft

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!editable) {
      return
    }

    const parsedOrder = Number(activeDraft.order)
    if (!Number.isFinite(parsedOrder) || parsedOrder <= 0) {
      return
    }

    onSave(activeItem.id, {
      label: activeDraft.label.trim(),
      order: parsedOrder,
      parentValue:
        activeDraft.parentValue.trim().length > 0 ? activeDraft.parentValue.trim() : null,
    })
  }

  return (
    <section className="builder-pane">
      <header className="builder-pane-header">
        <h2>Item Editor</h2>
        <span className="numeric">Value: {activeItem.value}</span>
      </header>

      <form className="builder-editor-form" onSubmit={handleSubmit}>
        <div className="builder-editor-grid">
          <label className="admin-form-field">
            <span>Label</span>
            <input
              value={activeDraft.label}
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
            <span>Order</span>
            <input
              type="number"
              min={1}
              value={activeDraft.order}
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

          <label className="admin-form-field">
            <span>Parent Value</span>
            <input
              value={activeDraft.parentValue}
              onChange={(event) =>
                setDraft((previousDraft) =>
                  previousDraft
                    ? {
                        ...previousDraft,
                        parentValue: event.target.value,
                      }
                    : previousDraft,
                )
              }
              disabled={!editable}
            />
          </label>

          <label className="admin-form-field">
            <span>Active</span>
            <input value={activeItem.isActive ? 'Yes' : 'No'} disabled />
          </label>
        </div>

        <footer className="builder-editor-actions">
          <button
            type="button"
            className="admin-button admin-button-ghost"
            onClick={() => setDraft(buildDraft(activeItem))}
            disabled={isSaving}
          >
            Reset
          </button>
          <button
            type="submit"
            className="admin-button admin-button-primary"
            disabled={!editable || isSaving}
          >
            {isSaving ? 'Saving...' : 'Save Item'}
          </button>
        </footer>
      </form>
    </section>
  )
}
