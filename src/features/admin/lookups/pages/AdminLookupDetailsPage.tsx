import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { ApiHttpError, queryKeys } from '../../../../shared/api'
import { notifySuccess } from '../../../../shared/ui/notifications'
import type {
  AddLookupItemRequest,
  LookupItemDto,
  UpdateLookupItemRequest,
} from '../../../../shared/types'
import { adminLookupsApi } from '../api/adminLookupsApi'
import { LookupItemEditorPanel } from '../components/LookupItemEditorPanel'
import { LookupItemsList } from '../components/LookupItemsList'
import '../../forms/pages/adminFormsPages.css'
import '../../builder/pages/adminBuilderPage.css'
import './adminLookupsPages.css'

interface MetadataDraft {
  name: string
  description: string
}

interface NewItemDraft {
  value: string
  label: string
  order: number
  parentValue: string
}

const initialItemDraft: NewItemDraft = {
  value: '',
  label: '',
  order: 1,
  parentValue: '',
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

function formatDate(value?: string) {
  if (!value) {
    return '-'
  }

  return new Date(value).toLocaleString()
}

function moveId(orderedIds: number[], itemId: number, direction: -1 | 1) {
  const sourceIndex = orderedIds.indexOf(itemId)
  if (sourceIndex < 0) {
    return orderedIds
  }

  const targetIndex = sourceIndex + direction
  if (targetIndex < 0 || targetIndex >= orderedIds.length) {
    return orderedIds
  }

  const nextIds = [...orderedIds]
  const [source] = nextIds.splice(sourceIndex, 1)
  nextIds.splice(targetIndex, 0, source)
  return nextIds
}

function toSortedItems(items: LookupItemDto[]) {
  return [...items].sort((a, b) => a.order - b.order)
}

export function AdminLookupDetailsPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { lookupId: lookupIdParam } = useParams()

  const lookupId = Number(lookupIdParam)
  const isValidLookupId = Number.isFinite(lookupId) && lookupId > 0

  const [metadataDraft, setMetadataDraft] = useState<MetadataDraft>({
    name: '',
    description: '',
  })
  const [newItemDraft, setNewItemDraft] = useState<NewItemDraft>(initialItemDraft)
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null)
  const [orderedItemIds, setOrderedItemIds] = useState<number[]>([])

  const lookupQuery = useQuery({
    queryKey: queryKeys.admin.lookups.detail(lookupId),
    queryFn: () => adminLookupsApi.getLookupTable(lookupId),
    enabled: isValidLookupId,
  })

  const sortedItems = useMemo(
    () => toSortedItems(lookupQuery.data?.items ?? []),
    [lookupQuery.data?.items],
  )

  useEffect(() => {
    if (!lookupQuery.data) {
      return
    }

    setMetadataDraft({
      name: lookupQuery.data.name,
      description: lookupQuery.data.description,
    })

    const nextIds = sortedItems.map((item) => item.id)
    setOrderedItemIds(nextIds)

    setSelectedItemId((previousSelectedItemId) => {
      if (previousSelectedItemId && nextIds.includes(previousSelectedItemId)) {
        return previousSelectedItemId
      }

      return nextIds[0] ?? null
    })
  }, [lookupQuery.data, sortedItems])

  useEffect(() => {
    const nextOrder = sortedItems.length > 0 ? sortedItems.length + 1 : 1
    setNewItemDraft((previousDraft) => ({
      ...previousDraft,
      order: nextOrder,
    }))
  }, [sortedItems.length])

  const updateMetadataMutation = useMutation({
    mutationFn: () =>
      adminLookupsApi.updateLookupTable(lookupId, {
        name: metadataDraft.name.trim(),
        description: metadataDraft.description.trim(),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.lookups.detail(lookupId) })
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.lookups.list({}) })
      notifySuccess('Lookup metadata updated successfully.')
    },
  })

  const archiveLookupMutation = useMutation({
    mutationFn: () => adminLookupsApi.archiveLookupTable(lookupId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.lookups.all })
      notifySuccess('Lookup table archived successfully.')
    },
  })

  const addItemMutation = useMutation({
    mutationFn: (payload: AddLookupItemRequest) => adminLookupsApi.addLookupItem(lookupId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.lookups.detail(lookupId) })
      setNewItemDraft(initialItemDraft)
      notifySuccess('Lookup item added successfully.')
    },
  })

  const updateItemMutation = useMutation({
    mutationFn: ({ itemId, payload }: { itemId: number; payload: UpdateLookupItemRequest }) =>
      adminLookupsApi.updateLookupItem(lookupId, itemId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.lookups.detail(lookupId) })
      notifySuccess('Lookup item updated successfully.')
    },
  })

  const toggleActiveMutation = useMutation({
    mutationFn: ({ itemId, nextState }: { itemId: number; nextState: boolean }) =>
      adminLookupsApi.setLookupItemActiveState(lookupId, itemId, { isActive: nextState }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.lookups.detail(lookupId) })
      notifySuccess('Lookup item active state updated.')
    },
  })

  const reorderMutation = useMutation({
    mutationFn: (ids: number[]) =>
      adminLookupsApi.reorderLookupItems(lookupId, {
        items: ids.map((lookupItemId, index) => ({
          lookupItemId,
          order: index + 1,
        })),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.lookups.detail(lookupId) })
      notifySuccess('Lookup item order saved.')
    },
  })

  const selectedItem = useMemo(
    () => sortedItems.find((item) => item.id === selectedItemId) ?? null,
    [selectedItemId, sortedItems],
  )

  const isReorderDirty = useMemo(() => {
    const baseline = sortedItems.map((item) => item.id)
    if (baseline.length !== orderedItemIds.length) {
      return false
    }

    return baseline.some((itemId, index) => itemId !== orderedItemIds[index])
  }, [orderedItemIds, sortedItems])

  if (!isValidLookupId) {
    return (
      <section className="admin-page">
        <p className="admin-error">Invalid lookup id.</p>
      </section>
    )
  }

  const isArchived = lookupQuery.data?.isActive === false
  const editable = !isArchived
  const isAnyMutationPending =
    updateMetadataMutation.isPending ||
    archiveLookupMutation.isPending ||
    addItemMutation.isPending ||
    updateItemMutation.isPending ||
    toggleActiveMutation.isPending ||
    reorderMutation.isPending

  function handleAddItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const value = newItemDraft.value.trim()
    const label = newItemDraft.label.trim()
    const parsedOrder = Number(newItemDraft.order)
    if (value.length === 0 || label.length === 0 || !Number.isFinite(parsedOrder) || parsedOrder <= 0) {
      return
    }

    addItemMutation.mutate({
      value,
      label,
      order: parsedOrder,
      parentValue:
        newItemDraft.parentValue.trim().length > 0 ? newItemDraft.parentValue.trim() : null,
    })
  }

  return (
    <section className="admin-page lookup-details-page">
      <header className="admin-page-header">
        <div>
          <h1>Lookup Details</h1>
          <p>
            Lookup <span className="numeric">#{lookupId}</span>
          </p>
        </div>

        <div className="admin-inline-actions">
          <button
            type="button"
            className="admin-button admin-button-ghost"
            onClick={() => navigate('/admin/lookups')}
          >
            Back to Lookups
          </button>

          <button
            type="button"
            className="admin-button admin-button-danger"
            onClick={() => archiveLookupMutation.mutate()}
            disabled={!editable || archiveLookupMutation.isPending}
          >
            {archiveLookupMutation.isPending ? 'Archiving...' : 'Archive Lookup'}
          </button>
        </div>
      </header>

      {lookupQuery.isLoading ? <p className="admin-info">Loading lookup details...</p> : null}
      {lookupQuery.isError ? <p className="admin-error">{getErrorMessage(lookupQuery.error)}</p> : null}

      {!editable && lookupQuery.data ? (
        <div className="builder-readonly-note">This lookup is archived and is now read-only.</div>
      ) : null}

      {lookupQuery.data ? (
        <section className="admin-card lookup-metadata-card">
          <header className="admin-subheader">
            <h2>Metadata</h2>
            <p>Update lookup metadata and inspect table details.</p>
          </header>

          <form className="admin-form-grid" onSubmit={(event) => event.preventDefault()}>
            <div className="lookup-metadata-grid">
              <label className="admin-form-field">
                <span>Name</span>
                <input
                  value={metadataDraft.name}
                  onChange={(event) =>
                    setMetadataDraft((previousDraft) => ({
                      ...previousDraft,
                      name: event.target.value,
                    }))
                  }
                  disabled={!editable}
                />
              </label>

              <label className="admin-form-field">
                <span>Code</span>
                <input value={lookupQuery.data.code} disabled />
              </label>

              <label className="admin-form-field">
                <span>Description</span>
                <textarea
                  rows={3}
                  value={metadataDraft.description}
                  onChange={(event) =>
                    setMetadataDraft((previousDraft) => ({
                      ...previousDraft,
                      description: event.target.value,
                    }))
                  }
                  disabled={!editable}
                />
              </label>
            </div>

            <div className="lookup-meta-inline">
              <span>Status: {editable ? 'Active' : 'Archived'}</span>
              <span>Created: {formatDate(lookupQuery.data.createdAt)}</span>
              <span>Updated: {formatDate(lookupQuery.data.updatedAt)}</span>
            </div>

            <div className="admin-inline-actions">
              <button
                type="button"
                className="admin-button admin-button-primary"
                onClick={() => updateMetadataMutation.mutate()}
                disabled={!editable || updateMetadataMutation.isPending}
              >
                {updateMetadataMutation.isPending ? 'Saving...' : 'Save Metadata'}
              </button>
            </div>
          </form>
        </section>
      ) : null}

      {lookupQuery.data ? (
        <section className="admin-card">
          <header className="admin-subheader">
            <h2>Add Item</h2>
            <p>Create lookup items for this table.</p>
          </header>

          <form className="lookup-add-item-form" onSubmit={handleAddItem}>
            <input
              placeholder="Value"
              value={newItemDraft.value}
              onChange={(event) =>
                setNewItemDraft((previousDraft) => ({
                  ...previousDraft,
                  value: event.target.value,
                }))
              }
              disabled={!editable}
            />
            <input
              placeholder="Label"
              value={newItemDraft.label}
              onChange={(event) =>
                setNewItemDraft((previousDraft) => ({
                  ...previousDraft,
                  label: event.target.value,
                }))
              }
              disabled={!editable}
            />
            <input
              type="number"
              min={1}
              placeholder="Order"
              value={newItemDraft.order}
              onChange={(event) =>
                setNewItemDraft((previousDraft) => ({
                  ...previousDraft,
                  order: Number(event.target.value),
                }))
              }
              disabled={!editable}
            />
            <input
              placeholder="Parent Value"
              value={newItemDraft.parentValue}
              onChange={(event) =>
                setNewItemDraft((previousDraft) => ({
                  ...previousDraft,
                  parentValue: event.target.value,
                }))
              }
              disabled={!editable}
            />
            <button
              type="submit"
              className="admin-button admin-button-primary"
              disabled={!editable || addItemMutation.isPending}
            >
              {addItemMutation.isPending ? 'Adding...' : 'Add Item'}
            </button>
          </form>
        </section>
      ) : null}

      {lookupQuery.data ? (
        <div className="builder-grid">
          <LookupItemsList
            items={lookupQuery.data.items}
            orderedItemIds={orderedItemIds}
            selectedItemId={selectedItemId}
            editable={editable}
            isReorderDirty={isReorderDirty}
            isMutating={isAnyMutationPending}
            onSelectItem={setSelectedItemId}
            onToggleActive={(itemId, nextState) =>
              toggleActiveMutation.mutate({ itemId, nextState })
            }
            onMoveUp={(itemId) => setOrderedItemIds((previousIds) => moveId(previousIds, itemId, -1))}
            onMoveDown={(itemId) => setOrderedItemIds((previousIds) => moveId(previousIds, itemId, 1))}
            onResetOrder={() => setOrderedItemIds(sortedItems.map((item) => item.id))}
            onSaveOrder={() => reorderMutation.mutate(orderedItemIds)}
          />

          <LookupItemEditorPanel
            selectedItem={selectedItem}
            editable={editable}
            isSaving={updateItemMutation.isPending}
            onSave={(itemId, payload) => updateItemMutation.mutate({ itemId, payload })}
          />
        </div>
      ) : null}

      {updateMetadataMutation.isError ? (
        <p className="admin-error">{getErrorMessage(updateMetadataMutation.error)}</p>
      ) : null}
      {archiveLookupMutation.isError ? (
        <p className="admin-error">{getErrorMessage(archiveLookupMutation.error)}</p>
      ) : null}
      {addItemMutation.isError ? <p className="admin-error">{getErrorMessage(addItemMutation.error)}</p> : null}
      {updateItemMutation.isError ? (
        <p className="admin-error">{getErrorMessage(updateItemMutation.error)}</p>
      ) : null}
      {toggleActiveMutation.isError ? (
        <p className="admin-error">{getErrorMessage(toggleActiveMutation.error)}</p>
      ) : null}
      {reorderMutation.isError ? <p className="admin-error">{getErrorMessage(reorderMutation.error)}</p> : null}
      {isAnyMutationPending ? <p className="admin-info">Applying lookup changes...</p> : null}
    </section>
  )
}

