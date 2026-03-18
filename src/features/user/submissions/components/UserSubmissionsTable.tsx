import type { SubmissionSummaryDto } from '../../../../shared/types'

interface UserSubmissionsTableProps {
  submissions: SubmissionSummaryDto[]
  onOpenDetails: (submissionId: number) => void
}

function formatDate(value: string) {
  return new Date(value).toLocaleString()
}

function getPreviewText(submission: SubmissionSummaryDto) {
  return `Version #${submission.formVersionId} submission`
}

export function UserSubmissionsTable({
  submissions,
  onOpenDetails,
}: UserSubmissionsTableProps) {
  if (submissions.length === 0) {
    return <p className="admin-empty">No submissions found for this form.</p>
  }

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Submission ID</th>
            <th>User ID</th>
            <th>Submitted At</th>
            <th>Preview</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {submissions.map((submission) => (
            <tr
              key={submission.id}
              className="submission-row-clickable"
              tabIndex={0}
              onClick={() => onOpenDetails(submission.id)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  onOpenDetails(submission.id)
                }
              }}
            >
              <td className="numeric">{submission.id}</td>
              <td>{submission.userId}</td>
              <td>{formatDate(submission.submittedAt)}</td>
              <td className="submission-preview">{getPreviewText(submission)}</td>
              <td>
                <button
                  type="button"
                  className="admin-button admin-button-primary"
                  onClick={(event) => {
                    event.stopPropagation()
                    onOpenDetails(submission.id)
                  }}
                >
                  View Details
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
