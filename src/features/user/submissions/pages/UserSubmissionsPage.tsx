import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { ApiHttpError, queryKeys } from '../../../../shared/api'
import { userSubmissionsApi } from '../api/userSubmissionsApi'
import { UserSubmissionsTable } from '../components/UserSubmissionsTable'
import '../../../admin/forms/pages/adminFormsPages.css'
import './userSubmissionsPages.css'

const PAGE_SIZE = 10

function getErrorMessage(error: unknown) {
  if (error instanceof ApiHttpError) {
    return error.problem?.detail ?? error.problem?.title ?? error.message
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Unexpected error'
}

export function UserSubmissionsPage() {
  const navigate = useNavigate()
  const { formCode: formCodeParam } = useParams()

  const [pageNumber, setPageNumber] = useState(1)
  const [filterInput, setFilterInput] = useState('')
  const [appliedUserId, setAppliedUserId] = useState('')

  const formCode = formCodeParam?.trim() ?? ''
  const hasValidCode = formCode.length > 0

  const submissionsQuery = useQuery({
    queryKey: queryKeys.user.submissions.list(formCode, {
      pageNumber,
      pageSize: PAGE_SIZE,
      userId: appliedUserId || undefined,
    }),
    queryFn: () =>
      userSubmissionsApi.listSubmissions(formCode, {
        pageNumber,
        pageSize: PAGE_SIZE,
        userId: appliedUserId || undefined,
      }),
    enabled: hasValidCode,
  })

  const pageInfo = useMemo(() => {
    const totalCount = submissionsQuery.data?.totalCount ?? 0
    const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
    return { totalCount, totalPages }
  }, [submissionsQuery.data?.totalCount])

  useEffect(() => {
    if (pageNumber > pageInfo.totalPages) {
      setPageNumber(pageInfo.totalPages)
    }
  }, [pageInfo.totalPages, pageNumber])

  if (!hasValidCode) {
    return (
      <section className="admin-page user-page">
        <p className="admin-error">Invalid form code.</p>
      </section>
    )
  }

  return (
    <section className="admin-page user-page">
      <header className="admin-page-header">
        <div>
          <h1>Submission History</h1>
          <p>
            Form code: <span className="numeric">{formCode}</span>
          </p>
        </div>
        <button
          type="button"
          className="admin-button admin-button-ghost"
          onClick={() => navigate(`/forms/${formCode}`)}
        >
          Back to Form
        </button>
      </header>

      <section className="admin-card submissions-filter-card">
        <form
          className="submissions-filter-form"
          onSubmit={(event) => {
            event.preventDefault()
            setAppliedUserId(filterInput.trim())
            setPageNumber(1)
          }}
        >
          <label className="admin-form-field">
            <span>Filter by User ID</span>
            <input
              value={filterInput}
              onChange={(event) => setFilterInput(event.target.value)}
              placeholder="user-123"
            />
          </label>

          <div className="admin-inline-actions">
            <button
              type="submit"
              className="admin-button admin-button-primary"
              disabled={submissionsQuery.isFetching}
            >
              Apply
            </button>
            <button
              type="button"
              className="admin-button admin-button-ghost"
              onClick={() => {
                setFilterInput('')
                setAppliedUserId('')
                setPageNumber(1)
              }}
              disabled={
                submissionsQuery.isFetching ||
                (appliedUserId.length === 0 && filterInput.length === 0)
              }
            >
              Clear
            </button>
          </div>
        </form>
      </section>

      {submissionsQuery.data ? (
        <p className="submissions-summary">
          Showing <span className="numeric">{submissionsQuery.data.items.length}</span> of{' '}
          <span className="numeric">{pageInfo.totalCount}</span> submissions
          {appliedUserId ? (
            <>
              {' '}
              for user <strong>{appliedUserId}</strong>
            </>
          ) : null}
          .
        </p>
      ) : null}

      {submissionsQuery.isLoading ? <p className="admin-info">Loading submissions...</p> : null}
      {submissionsQuery.isError ? (
        <p className="admin-error">{getErrorMessage(submissionsQuery.error)}</p>
      ) : null}

      {submissionsQuery.data ? (
        <>
          <UserSubmissionsTable
            submissions={submissionsQuery.data.items}
            onOpenDetails={(submissionId) =>
              navigate(`/submissions/${submissionId}`, {
                state: {
                  returnTo: `/forms/${formCode}/submissions`,
                },
              })
            }
          />

          <div className="admin-pagination">
            <button
              type="button"
              className="admin-button admin-button-ghost"
              onClick={() => setPageNumber((previousPage) => Math.max(1, previousPage - 1))}
              disabled={pageNumber <= 1 || submissionsQuery.isFetching}
            >
              Previous
            </button>
            <span>
              Page <span className="numeric">{pageNumber}</span> of{' '}
              <span className="numeric">{pageInfo.totalPages}</span>
            </span>
            <button
              type="button"
              className="admin-button admin-button-ghost"
              onClick={() =>
                setPageNumber((previousPage) => Math.min(pageInfo.totalPages, previousPage + 1))
              }
              disabled={pageNumber >= pageInfo.totalPages || submissionsQuery.isFetching}
            >
              Next
            </button>
          </div>
        </>
      ) : null}
    </section>
  )
}

