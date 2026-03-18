import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { ApiHttpError, queryKeys } from '../../../../shared/api'
import { notifySuccess } from '../../../../shared/ui/notifications'
import { adminVersionsApi } from '../../../admin/versions/api/adminVersionsApi'
import { VersionsTable } from '../../../admin/versions/components/VersionsTable'
import { adminFormsApi } from '../api/adminFormsApi'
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

function formatDate(value: string) {
  return new Date(value).toLocaleString()
}

export function AdminFormDetailsPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { formId: formIdParam } = useParams()
  const [pageNumber, setPageNumber] = useState(1)

  const formId = Number(formIdParam)
  const isValidFormId = Number.isFinite(formId) && formId > 0

  const formQuery = useQuery({
    queryKey: queryKeys.admin.forms.detail(formId),
    queryFn: () => adminFormsApi.getFormById(formId),
    enabled: isValidFormId,
  })

  const versionsQuery = useQuery({
    queryKey: queryKeys.admin.versions.list(formId, { pageNumber, pageSize: PAGE_SIZE }),
    queryFn: () => adminVersionsApi.listVersions(formId, { pageNumber, pageSize: PAGE_SIZE }),
    enabled: isValidFormId,
  })

  const createDraftMutation = useMutation({
    mutationFn: () => adminVersionsApi.createVersion(formId, {}),
    onSuccess: async (createdVersion) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.forms.detail(formId) })
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.versions.all })
      notifySuccess('Draft version created successfully.')
      navigate(`/admin/forms/${formId}/versions/${createdVersion.id}/builder`)
    },
  })

  const publishVersionMutation = useMutation({
    mutationFn: (versionId: number) => adminVersionsApi.publishVersion(formId, versionId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.forms.detail(formId) })
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.versions.all })
      notifySuccess('Version published successfully.')
    },
  })

  const archiveVersionMutation = useMutation({
    mutationFn: (versionId: number) => adminVersionsApi.archiveVersion(formId, versionId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.forms.detail(formId) })
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.versions.all })
      notifySuccess('Version archived successfully.')
    },
  })

  const pageInfo = useMemo(() => {
    const totalCount = versionsQuery.data?.totalCount ?? 0
    const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
    return { totalPages }
  }, [versionsQuery.data?.totalCount])

  if (!isValidFormId) {
    return (
      <section className="admin-page">
        <p className="admin-error">Invalid form id.</p>
      </section>
    )
  }

  const actionPending =
    createDraftMutation.isPending ||
    publishVersionMutation.isPending ||
    archiveVersionMutation.isPending

  return (
    <section className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1>Form Details</h1>
          <p>View metadata, inspect versions, and manage version actions.</p>
        </div>
        <div className="admin-inline-actions">
          <button
            type="button"
            className="admin-button admin-button-ghost"
            onClick={() => navigate('/admin/forms')}
          >
            Back to Forms
          </button>
          <button
            type="button"
            className="admin-button admin-button-primary"
            onClick={() => createDraftMutation.mutate()}
            disabled={actionPending}
          >
            {createDraftMutation.isPending ? 'Creating Draft...' : 'Create New Draft'}
          </button>
        </div>
      </header>

      {formQuery.isLoading ? <p className="admin-info">Loading form metadata...</p> : null}
      {formQuery.isError ? <p className="admin-error">{getErrorMessage(formQuery.error)}</p> : null}

      {formQuery.data ? (
        <div className="admin-card-grid">
          <article className="admin-card">
            <h2>{formQuery.data.name}</h2>
            <p>
              <strong>Code:</strong> <span className="numeric">{formQuery.data.code}</span>
            </p>
            <p>
              <strong>Description:</strong> {formQuery.data.description}
            </p>
            <p>
              <strong>Created:</strong> {formatDate(formQuery.data.createdAt)}
            </p>
            <p>
              <strong>Updated:</strong> {formatDate(formQuery.data.updatedAt)}
            </p>
          </article>
        </div>
      ) : null}

      <section className="admin-card">
        <header className="admin-subheader">
          <h2>Versions</h2>
          <p>Status visibility and actions are aligned with backend rules.</p>
        </header>

        {versionsQuery.isLoading ? <p className="admin-info">Loading versions...</p> : null}
        {versionsQuery.isError ? (
          <p className="admin-error">{getErrorMessage(versionsQuery.error)}</p>
        ) : null}

        {versionsQuery.data ? (
          <>
            <VersionsTable
              versions={versionsQuery.data.items}
              isActionPending={actionPending}
              onOpenBuilder={(versionId) =>
                navigate(`/admin/forms/${formId}/versions/${versionId}/builder`)
              }
              onPublish={(versionId) => publishVersionMutation.mutate(versionId)}
              onArchive={(versionId) => archiveVersionMutation.mutate(versionId)}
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

        {createDraftMutation.isError ? (
          <p className="admin-error">{getErrorMessage(createDraftMutation.error)}</p>
        ) : null}
        {publishVersionMutation.isError ? (
          <p className="admin-error">{getErrorMessage(publishVersionMutation.error)}</p>
        ) : null}
        {archiveVersionMutation.isError ? (
          <p className="admin-error">{getErrorMessage(archiveVersionMutation.error)}</p>
        ) : null}
      </section>
    </section>
  )
}

