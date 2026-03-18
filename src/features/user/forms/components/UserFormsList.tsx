import type { FormSummaryDto } from '../../../../shared/types'

interface UserFormsListProps {
  forms: FormSummaryDto[]
  onStartForm: (formCode: string) => void
}

export function UserFormsList({ forms, onStartForm }: UserFormsListProps) {
  if (forms.length === 0) {
    return <p className="user-empty">No forms available right now.</p>
  }

  return (
    <div className="user-forms-grid">
      {forms.map((form) => (
        <article key={form.id} className="user-form-card">
          <header className="user-form-card-header">
            <h2>{form.name}</h2>
            <span className="numeric">{form.code}</span>
          </header>
          <p>{form.description}</p>
          <footer>
            <button
              type="button"
              className="admin-button admin-button-primary"
              onClick={() => onStartForm(form.code)}
            >
              Start Form
            </button>
          </footer>
        </article>
      ))}
    </div>
  )
}
