import type { FormSummaryDto } from '../../../../shared/types'

interface FormsTableProps {
  forms: FormSummaryDto[]
  onOpenForm: (formId: number) => void
}

function formatDate(value: string) {
  return new Date(value).toLocaleString()
}

export function FormsTable({ forms, onOpenForm }: FormsTableProps) {
  if (forms.length === 0) {
    return <p className="admin-empty">No forms found.</p>
  }

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Code</th>
            <th>Description</th>
            <th>Updated</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {forms.map((form) => (
            <tr key={form.id}>
              <td>{form.name}</td>
              <td className="numeric">{form.code}</td>
              <td>{form.description}</td>
              <td>{formatDate(form.updatedAt)}</td>
              <td>
                <button
                  type="button"
                  className="admin-button admin-button-ghost"
                  onClick={() => onOpenForm(form.id)}
                >
                  Open
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
