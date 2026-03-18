import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { CreateLookupTableRequest } from '../../../../shared/types'

interface CreateLookupDialogProps {
  isOpen: boolean
  isSubmitting: boolean
  errorMessage: string | null
  onCancel: () => void
  onSubmit: (payload: CreateLookupTableRequest) => void
}

interface LookupDraft {
  name: string
  code: string
  description: string
}

const initialDraft: LookupDraft = {
  name: '',
  code: '',
  description: '',
}

function normalizeCode(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '')
}

export function CreateLookupDialog({
  isOpen,
  isSubmitting,
  errorMessage,
  onCancel,
  onSubmit,
}: CreateLookupDialogProps) {
  const [draft, setDraft] = useState<LookupDraft>(initialDraft)

  useEffect(() => {
    if (!isOpen) {
      setDraft(initialDraft)
    }
  }, [isOpen])

  if (!isOpen) {
    return null
  }

  const normalizedCode = normalizeCode(draft.code)
  const isValid =
    draft.name.trim().length > 0 &&
    normalizedCode.length > 0 &&
    draft.description.trim().length > 0

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!isValid) {
      return
    }

    onSubmit({
      name: draft.name.trim(),
      code: normalizedCode,
      description: draft.description.trim(),
    })
  }

  return (
    <div className="admin-overlay" role="dialog" aria-modal="true" aria-label="Create lookup">
      <form className="admin-modal" onSubmit={handleSubmit}>
        <header className="admin-modal-header">
          <h2>Create Lookup Table</h2>
          <button type="button" className="admin-button admin-button-ghost" onClick={onCancel}>
            Close
          </button>
        </header>

        <div className="admin-form-grid">
          <label className="admin-form-field">
            <span>Name</span>
            <input
              value={draft.name}
              onChange={(event) =>
                setDraft((previous) => ({ ...previous, name: event.target.value }))
              }
              placeholder="Departments"
            />
          </label>

          <label className="admin-form-field">
            <span>Code</span>
            <input
              value={draft.code}
              onChange={(event) =>
                setDraft((previous) => ({ ...previous, code: event.target.value }))
              }
              placeholder="departments"
            />
            <small>Normalized: {normalizedCode || '-'}</small>
          </label>

          <label className="admin-form-field">
            <span>Description</span>
            <textarea
              rows={3}
              value={draft.description}
              onChange={(event) =>
                setDraft((previous) => ({ ...previous, description: event.target.value }))
              }
              placeholder="Department list"
            />
          </label>
        </div>

        {errorMessage ? <p className="admin-error">{errorMessage}</p> : null}

        <footer className="admin-modal-actions">
          <button
            type="button"
            className="admin-button admin-button-ghost"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="admin-button admin-button-primary"
            disabled={isSubmitting || !isValid}
          >
            {isSubmitting ? 'Creating...' : 'Create Lookup'}
          </button>
        </footer>
      </form>
    </div>
  )
}
