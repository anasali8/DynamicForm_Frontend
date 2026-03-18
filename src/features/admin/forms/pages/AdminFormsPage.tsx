import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { ApiHttpError, queryKeys } from '../../../../shared/api'
import { notifySuccess } from '../../../../shared/ui/notifications'
import type { CreateFormRequest } from '../../../../shared/types'
import { adminFormsApi } from '../api/adminFormsApi'
import { CreateFormDialog } from '../components/CreateFormDialog'
import { FormsTable } from '../components/FormsTable'
import './adminFormsPages.css'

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

export function AdminFormsPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [pageNumber, setPageNumber] = useState(1)
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  const formsQuery = useQuery({
    queryKey: queryKeys.admin.forms.list({ pageNumber, pageSize: PAGE_SIZE }),
    queryFn: () => adminFormsApi.listForms({ pageNumber, pageSize: PAGE_SIZE }),
  })

  const createFormMutation = useMutation({
    mutationFn: (payload: CreateFormRequest) => adminFormsApi.createForm(payload),
    onSuccess: async (createdForm) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.forms.all })
      notifySuccess('Form created successfully.')

      const initialVersionId = createdForm.versions[0]?.id
      if (initialVersionId) {
        navigate(`/admin/forms/${createdForm.id}/versions/${initialVersionId}/builder`)
        return
      }

      navigate(`/admin/forms/${createdForm.id}`)
    },
  })

  const pageInfo = useMemo(() => {
    const totalCount = formsQuery.data?.totalCount ?? 0
    const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
    return { totalCount, totalPages }
  }, [formsQuery.data?.totalCount])

  return (
    <section className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1>Admin Forms</h1>
          <p>Manage forms and navigate to version details.</p>
        </div>
        <button
          type="button"
          className="admin-button admin-button-primary"
          onClick={() => setIsCreateOpen(true)}
        >
          Create Form
        </button>
      </header>

      {formsQuery.isLoading ? <p className="admin-info">Loading forms...</p> : null}
      {formsQuery.isError ? (
        <p className="admin-error">{getErrorMessage(formsQuery.error)}</p>
      ) : null}

      {formsQuery.data ? (
        <>
          <FormsTable
            forms={formsQuery.data.items}
            onOpenForm={(formId) => navigate(`/admin/forms/${formId}`)}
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
                setPageNumber((previousPage) =>
                  Math.min(pageInfo.totalPages, previousPage + 1),
                )
              }
              disabled={pageNumber >= pageInfo.totalPages}
            >
              Next
            </button>
          </div>
        </>
      ) : null}

      <CreateFormDialog
        isOpen={isCreateOpen}
        isSubmitting={createFormMutation.isPending}
        errorMessage={createFormMutation.isError ? getErrorMessage(createFormMutation.error) : null}
        onCancel={() => {
          if (!createFormMutation.isPending) {
            setIsCreateOpen(false)
          }
        }}
        onSubmit={(payload) => createFormMutation.mutate(payload)}
      />
    </section>
  )
}
