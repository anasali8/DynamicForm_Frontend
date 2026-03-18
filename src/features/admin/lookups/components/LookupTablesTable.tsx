import type { LookupTableSummaryDto } from '../../../../shared/types'

interface LookupTablesTableProps {
  lookups: LookupTableSummaryDto[]
  onOpenLookup: (lookupId: number) => void
}

function formatDate(value?: string) {
  if (!value) {
    return '-'
  }

  return new Date(value).toLocaleString()
}

function statusLabel(isActive?: boolean) {
  return isActive === false ? 'Archived' : 'Active'
}

export function LookupTablesTable({ lookups, onOpenLookup }: LookupTablesTableProps) {
  if (lookups.length === 0) {
    return <p className="admin-empty">No lookup tables found.</p>
  }

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Code</th>
            <th>Description</th>
            <th>Status</th>
            <th>Updated</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {lookups.map((lookup) => (
            <tr key={lookup.id}>
              <td>{lookup.name}</td>
              <td className="numeric">{lookup.code}</td>
              <td>{lookup.description}</td>
              <td>{statusLabel(lookup.isActive)}</td>
              <td>{formatDate(lookup.updatedAt)}</td>
              <td>
                <button
                  type="button"
                  className="admin-button admin-button-ghost"
                  onClick={() => onOpenLookup(lookup.id)}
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
