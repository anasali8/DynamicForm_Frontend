import { FormVersionStatus } from '../../../../shared/types'
import type { FormVersionSummaryDto } from '../../../../shared/types'

interface VersionsTableProps {
  versions: FormVersionSummaryDto[]
  isActionPending: boolean
  onOpenBuilder: (versionId: number) => void
  onPublish: (versionId: number) => void
  onArchive: (versionId: number) => void
}

function statusLabel(status: number) {
  if (status === FormVersionStatus.Draft) {
    return 'Draft'
  }

  if (status === FormVersionStatus.Published) {
    return 'Published'
  }

  if (status === FormVersionStatus.Archived) {
    return 'Archived'
  }

  return `Status ${status}`
}

function statusClass(status: number) {
  if (status === FormVersionStatus.Draft) {
    return 'admin-status admin-status-draft'
  }

  if (status === FormVersionStatus.Published) {
    return 'admin-status admin-status-published'
  }

  return 'admin-status admin-status-archived'
}

function formatDate(value: string | null | undefined) {
  if (!value) {
    return '-'
  }

  return new Date(value).toLocaleString()
}

export function VersionsTable({
  versions,
  isActionPending,
  onOpenBuilder,
  onPublish,
  onArchive,
}: VersionsTableProps) {
  if (versions.length === 0) {
    return <p className="admin-empty">No versions found.</p>
  }

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Version</th>
            <th>Status</th>
            <th>Published At</th>
            <th>Flags</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {versions.map((version) => {
            const isDraft = version.status === FormVersionStatus.Draft
            const canPublish = isDraft
            const canArchive = version.status !== FormVersionStatus.Archived

            return (
              <tr key={version.id}>
                <td className="numeric">v{version.versionNumber}</td>
                <td>
                  <span className={statusClass(version.status)}>{statusLabel(version.status)}</span>
                </td>
                <td>{formatDate(version.publishedAt)}</td>
                <td>
                  <div className="admin-inline-tags">
                    {version.isCurrent ? (
                      <span className="admin-tag admin-tag-current">Current</span>
                    ) : null}
                    {isDraft ? <span className="admin-tag admin-tag-editable">Editable</span> : null}
                  </div>
                </td>
                <td>
                  <div className="admin-inline-actions">
                    <button
                      type="button"
                      className="admin-button admin-button-ghost"
                      disabled={!isDraft || isActionPending}
                      onClick={() => onOpenBuilder(version.id)}
                    >
                      Open Builder
                    </button>

                    <button
                      type="button"
                      className="admin-button admin-button-primary"
                      disabled={!canPublish || isActionPending}
                      onClick={() => onPublish(version.id)}
                    >
                      Publish
                    </button>

                    <button
                      type="button"
                      className="admin-button admin-button-danger"
                      disabled={!canArchive || isActionPending}
                      onClick={() => onArchive(version.id)}
                    >
                      Archive
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
