import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { CreateFormRequest } from '../../../../shared/types'

interface CreateFormDialogProps {
  isOpen: boolean
  isSubmitting: boolean
  errorMessage: string | null
  onCancel: () => void
  onSubmit: (payload: CreateFormRequest) => void
}

interface FormDraft {
  name: string
  code: string
  description: string
}

const initialDraft: FormDraft = {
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

export function CreateFormDialog({
  isOpen,
  isSubmitting,
  errorMessage,
  onCancel,
  onSubmit,
}: CreateFormDialogProps) {
  const [draft, setDraft] = useState<FormDraft>(initialDraft)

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
    <div className="admin-overlay" role="dialog" aria-modal="true" aria-label="Create form">
      <form className="admin-modal" onSubmit={handleSubmit}>
        <header className="admin-modal-header">
          <h2>Create Form</h2>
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
                setDraft((previousDraft) => ({ ...previousDraft, name: event.target.value }))
              }
              placeholder="Employee Onboarding"
            />
          </label>

          <label className="admin-form-field">
            <span>Code</span>
            <input
              value={draft.code}
              onChange={(event) =>
                setDraft((previousDraft) => ({ ...previousDraft, code: event.target.value }))
              }
              placeholder="employee_onboarding"
            />
            <small>Normalized: {normalizedCode || '-'}</small>
          </label>

          <label className="admin-form-field">
            <span>Description</span>
            <textarea
              rows={3}
              value={draft.description}
              onChange={(event) =>
                setDraft((previousDraft) => ({
                  ...previousDraft,
                  description: event.target.value,
                }))
              }
              placeholder="Onboarding form"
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
            {isSubmitting ? 'Creating...' : 'Create Form'}
          </button>
        </footer>
      </form>
    </div>
  )
}
