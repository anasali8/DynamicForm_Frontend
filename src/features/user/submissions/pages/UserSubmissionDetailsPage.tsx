import { useQuery } from '@tanstack/react-query'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { ApiHttpError, queryKeys } from '../../../../shared/api'
import { userSubmissionsApi } from '../api/userSubmissionsApi'
import { SubmissionDetailsGroups } from '../components/SubmissionDetailsGroups'
import '../../../admin/forms/pages/adminFormsPages.css'
import './userSubmissionsPages.css'

interface SubmissionDetailsNavigationState {
  returnTo?: string
}

function getErrorMessage(error: unknown) {
  if (error instanceof ApiHttpError) {
    return error.problem?.detail ?? error.problem?.title ?? error.message
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Unexpected error'
}

function formatDate(value: string) {
  return new Date(value).toLocaleString()
}

export function UserSubmissionDetailsPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { submissionId: submissionIdParam } = useParams()

  const navigationState = location.state as SubmissionDetailsNavigationState | null
  const returnPath = navigationState?.returnTo

  const submissionId = Number(submissionIdParam)
  const isValidSubmissionId = Number.isFinite(submissionId) && submissionId > 0

  const detailQuery = useQuery({
    queryKey: queryKeys.user.submissions.detail(submissionId),
    queryFn: () => userSubmissionsApi.getSubmissionById(submissionId),
    enabled: isValidSubmissionId,
  })

  if (!isValidSubmissionId) {
    return (
      <section className="admin-page user-page">
        <p className="admin-error">Invalid submission id.</p>
      </section>
    )
  }

  return (
    <section className="admin-page user-page">
      <header className="admin-page-header">
        <div>
          <h1>Submission Details</h1>
          <p>
            Submission ID: <span className="numeric">{submissionId}</span>
          </p>
        </div>

        <button
          type="button"
          className="admin-button admin-button-ghost"
          onClick={() => {
            if (returnPath) {
              navigate(returnPath)
              return
            }

            navigate(-1)
          }}
        >
          Back to Submissions
        </button>
      </header>

      {detailQuery.isLoading ? <p className="admin-info">Loading submission details...</p> : null}
      {detailQuery.isError ? (
        <p className="admin-error">{getErrorMessage(detailQuery.error)}</p>
      ) : null}

      {detailQuery.data ? (
        <>
          <section className="admin-card submission-meta-card">
            <div className="submission-meta-grid">
              <div>
                <strong>Submission ID</strong>
                <p className="numeric">{detailQuery.data.id}</p>
              </div>
              <div>
                <strong>Form ID</strong>
                <p className="numeric">{detailQuery.data.formId}</p>
              </div>
              <div>
                <strong>Form Version ID</strong>
                <p className="numeric">{detailQuery.data.formVersionId}</p>
              </div>
              <div>
                <strong>User ID</strong>
                <p>{detailQuery.data.userId}</p>
              </div>
              <div>
                <strong>Submitted At</strong>
                <p>{formatDate(detailQuery.data.submittedAt)}</p>
              </div>
            </div>
          </section>

          <SubmissionDetailsGroups groups={detailQuery.data.groups} />
        </>
      ) : null}
    </section>
  )
}

