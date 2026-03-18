import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { ApiHttpError, queryKeys } from '../../../../shared/api'
import { notifySuccess } from '../../../../shared/ui/notifications'
import type { CreateLookupTableRequest } from '../../../../shared/types'
import { adminLookupsApi } from '../api/adminLookupsApi'
import { CreateLookupDialog } from '../components/CreateLookupDialog'
import { LookupTablesTable } from '../components/LookupTablesTable'
import '../../forms/pages/adminFormsPages.css'
import './adminLookupsPages.css'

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

export function AdminLookupsPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [pageNumber, setPageNumber] = useState(1)
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  const lookupListQuery = useQuery({
    queryKey: queryKeys.admin.lookups.list({ pageNumber, pageSize: PAGE_SIZE }),
    queryFn: () => adminLookupsApi.listLookupTables({ pageNumber, pageSize: PAGE_SIZE }),
  })

  const createLookupMutation = useMutation({
    mutationFn: (payload: CreateLookupTableRequest) => adminLookupsApi.createLookupTable(payload),
    onSuccess: async (createdLookup) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.lookups.all })
      notifySuccess('Lookup table created successfully.')
      navigate(`/admin/lookups/${createdLookup.id}`)
    },
  })

  const pageInfo = useMemo(() => {
    const totalCount = lookupListQuery.data?.totalCount ?? 0
    const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
    return { totalPages }
  }, [lookupListQuery.data?.totalCount])

  return (
    <section className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1>Lookup Tables</h1>
          <p>Create and manage reusable lookup tables.</p>
        </div>

        <button
          type="button"
          className="admin-button admin-button-primary"
          onClick={() => setIsCreateOpen(true)}
        >
          Create Lookup
        </button>
      </header>

      {lookupListQuery.isLoading ? <p className="admin-info">Loading lookup tables...</p> : null}
      {lookupListQuery.isError ? (
        <p className="admin-error">{getErrorMessage(lookupListQuery.error)}</p>
      ) : null}

      {lookupListQuery.data ? (
        <>
          <LookupTablesTable
            lookups={lookupListQuery.data.items}
            onOpenLookup={(lookupId) => navigate(`/admin/lookups/${lookupId}`)}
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

      <CreateLookupDialog
        isOpen={isCreateOpen}
        isSubmitting={createLookupMutation.isPending}
        errorMessage={
          createLookupMutation.isError ? getErrorMessage(createLookupMutation.error) : null
        }
        onCancel={() => {
          if (!createLookupMutation.isPending) {
            setIsCreateOpen(false)
          }
        }}
        onSubmit={(payload) => createLookupMutation.mutate(payload)}
      />
    </section>
  )
}

