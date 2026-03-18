import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { ApiHttpError, queryKeys } from '../../../../shared/api'
import { userFormsApi } from '../api/userFormsApi'
import { UserFormsList } from '../components/UserFormsList'
import '../../../admin/forms/pages/adminFormsPages.css'
import './userFormsPages.css'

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

export function UserFormsPage() {
  const navigate = useNavigate()
  const [pageNumber, setPageNumber] = useState(1)

  const formsQuery = useQuery({
    queryKey: queryKeys.user.forms.list({ pageNumber, pageSize: PAGE_SIZE }),
    queryFn: () => userFormsApi.listForms({ pageNumber, pageSize: PAGE_SIZE }),
  })

  const pageInfo = useMemo(() => {
    const totalCount = formsQuery.data?.totalCount ?? 0
    const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
    return { totalPages }
  }, [formsQuery.data?.totalCount])

  return (
    <section className="admin-page user-page">
      <header className="admin-page-header">
        <div>
          <h1>Available Forms</h1>
          <p>Choose a form and open the current published version.</p>
        </div>
      </header>

      {formsQuery.isLoading ? <p className="admin-info">Loading forms...</p> : null}
      {formsQuery.isError ? <p className="admin-error">{getErrorMessage(formsQuery.error)}</p> : null}

      {formsQuery.data ? (
        <>
          <UserFormsList
            forms={formsQuery.data.items}
            onStartForm={(formCode) => navigate(`/forms/${formCode}`)}
          />

          <div className="admin-pagination">
            <button
              type="button"
              className="admin-button admin-button-ghost"
              onClick={() => setPageNumber((previousPage) => Math.max(1, previousPage - 1))}
              disabled={pageNumber <= 1}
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
              disabled={pageNumber >= pageInfo.totalPages}
            >
              Next
            </button>
          </div>
        </>
      ) : null}
    </section>
  )
}

