import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { ApiHttpError, queryKeys } from '../../../../shared/api'
import { DynamicFormRenderer, mapAdminVersionDetailToSchema } from '../../../../shared/form-engine'
import { notifySuccess } from '../../../../shared/ui/notifications'
import { FieldType, FormVersionStatus } from '../../../../shared/types'
import type { AddFieldRequest, FormFieldDto } from '../../../../shared/types'
import { adminFormsApi } from '../../forms/api/adminFormsApi'
import { adminBuilderApi } from '../api/adminBuilderApi'
import { BuilderFieldEditorPanel } from '../components/BuilderFieldEditorPanel'
import type { BuilderFieldUpdatePayload } from '../components/BuilderFieldEditorPanel'
import { BuilderFieldList } from '../components/BuilderFieldList'
import './adminBuilderPage.css'

type BuilderMode = 'edit' | 'preview'

function getErrorMessage(error: unknown) {
  if (error instanceof ApiHttpError) {
    return error.problem?.detail ?? error.problem?.title ?? error.message
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Unexpected error'
}

function moveId(orderedIds: number[], fieldId: number, direction: -1 | 1) {
  const sourceIndex = orderedIds.indexOf(fieldId)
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

function getSortedFields(fields: FormFieldDto[]) {
  return [...fields].sort((a, b) => a.order - b.order)
}

function createDefaultFieldPayload(fields: FormFieldDto[]): AddFieldRequest {
  const nextOrder = fields.length + 1

  return {
    type: FieldType.Text,
    label: `Field ${nextOrder}`,
    name: `field_${nextOrder}`,
    isRequired: false,
    order: nextOrder,
    groupKey: null,
    bindingKey: null,
    regexPattern: null,
    configJson: '{}',
  }
}

export function AdminBuilderPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { formId: formIdParam, versionId: versionIdParam } = useParams()

  const formId = Number(formIdParam)
  const versionId = Number(versionIdParam)

  const isValidParams =
    Number.isFinite(formId) && formId > 0 && Number.isFinite(versionId) && versionId > 0

  const [mode, setMode] = useState<BuilderMode>('edit')
  const [selectedFieldId, setSelectedFieldId] = useState<number | null>(null)
  const [orderedFieldIds, setOrderedFieldIds] = useState<number[]>([])

  const formQuery = useQuery({
    queryKey: queryKeys.admin.forms.detail(formId),
    queryFn: () => adminFormsApi.getFormById(formId),
    enabled: isValidParams,
  })

  const versionQuery = useQuery({
    queryKey: queryKeys.admin.builder.versionDetail(formId, versionId),
    queryFn: () => adminBuilderApi.getVersionDetail(formId, versionId),
    enabled: isValidParams,
  })

  const sortedFields = useMemo(
    () => getSortedFields(versionQuery.data?.fields ?? []),
    [versionQuery.data?.fields],
  )

  useEffect(() => {
    if (sortedFields.length === 0) {
      setSelectedFieldId(null)
      setOrderedFieldIds([])
      return
    }

    const ids = sortedFields.map((field) => field.id)
    setOrderedFieldIds(ids)

    setSelectedFieldId((previousSelectedFieldId) => {
      if (previousSelectedFieldId && ids.includes(previousSelectedFieldId)) {
        return previousSelectedFieldId
      }

      return ids[0]
    })
  }, [sortedFields])

  const isDraft = versionQuery.data?.status === FormVersionStatus.Draft

  useEffect(() => {
    if (!isDraft) {
      setMode('preview')
    }
  }, [isDraft])

  const addFieldMutation = useMutation({
    mutationFn: () =>
      adminBuilderApi.addField(
        formId,
        versionId,
        createDefaultFieldPayload(versionQuery.data?.fields ?? []),
      ),
    onSuccess: async (createdField) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.admin.builder.versionDetail(formId, versionId),
      })
      setSelectedFieldId(createdField.id)
      notifySuccess('Field added successfully.')
    },
  })

  const updateFieldMutation = useMutation({
    mutationFn: ({ fieldId, ...payload }: BuilderFieldUpdatePayload) =>
      adminBuilderApi.updateField(formId, versionId, fieldId, payload),
    onSuccess: async (updatedField) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.admin.builder.versionDetail(formId, versionId),
      })
      setSelectedFieldId(updatedField.id)
      notifySuccess('Field updated successfully.')
    },
  })

  const deleteFieldMutation = useMutation({
    mutationFn: (fieldId: number) => adminBuilderApi.deleteField(formId, versionId, fieldId),
    onSuccess: async (_, deletedFieldId) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.admin.builder.versionDetail(formId, versionId),
      })

      setSelectedFieldId((previousSelectedFieldId) =>
        previousSelectedFieldId === deletedFieldId ? null : previousSelectedFieldId,
      )
      notifySuccess('Field deleted successfully.')
    },
  })

  const reorderMutation = useMutation({
    mutationFn: (ids: number[]) =>
      adminBuilderApi.reorderFields(formId, versionId, {
        items: ids.map((fieldId, index) => ({
          fieldId,
          order: index + 1,
        })),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.admin.builder.versionDetail(formId, versionId),
      })
      notifySuccess('Field order saved.')
    },
  })

  const selectedField = useMemo(
    () => (versionQuery.data?.fields ?? []).find((field) => field.id === selectedFieldId) ?? null,
    [selectedFieldId, versionQuery.data?.fields],
  )

  const isReorderDirty = useMemo(() => {
    const baseline = sortedFields.map((field) => field.id)
    if (baseline.length !== orderedFieldIds.length) {
      return false
    }

    return baseline.some((fieldId, index) => fieldId !== orderedFieldIds[index])
  }, [orderedFieldIds, sortedFields])

  const previewSchema = useMemo(() => {
    if (!versionQuery.data) {
      return null
    }

    return mapAdminVersionDetailToSchema(versionQuery.data, {
      formName: formQuery.data?.name ?? `Form ${formId}`,
      formCode: formQuery.data?.code ?? null,
    })
  }, [formId, formQuery.data?.code, formQuery.data?.name, versionQuery.data])

  if (!isValidParams) {
    return (
      <section className="admin-page">
        <p className="admin-error">Invalid formId/versionId route parameters.</p>
      </section>
    )
  }

  const isAnyPendingMutation =
    addFieldMutation.isPending ||
    updateFieldMutation.isPending ||
    deleteFieldMutation.isPending ||
    reorderMutation.isPending

  const editable = Boolean(isDraft) && mode === 'edit'

  return (
    <section className="admin-page builder-page">
      <header className="admin-page-header">
        <div>
          <h1>Form Builder</h1>
          <p>
            Form <span className="numeric">#{formId}</span>, Version{' '}
            <span className="numeric">#{versionId}</span>
          </p>
        </div>

        <div className="admin-inline-actions">
          <button
            type="button"
            className={mode === 'edit' ? 'admin-button admin-button-primary' : 'admin-button admin-button-ghost'}
            onClick={() => setMode('edit')}
            disabled={!isDraft}
          >
            Edit Mode
          </button>

          <button
            type="button"
            className={mode === 'preview' ? 'admin-button admin-button-primary' : 'admin-button admin-button-ghost'}
            onClick={() => setMode('preview')}
          >
            Preview Mode
          </button>

          <button
            type="button"
            className="admin-button admin-button-ghost"
            onClick={() => navigate(`/admin/forms/${formId}`)}
          >
            Back to Version List
          </button>
        </div>
      </header>

      {versionQuery.isLoading ? <p className="admin-info">Loading version...</p> : null}
      {versionQuery.isError ? (
        <p className="admin-error">{getErrorMessage(versionQuery.error)}</p>
      ) : null}

      {!isDraft && versionQuery.data ? (
        <div className="builder-readonly-note">
          Only Draft versions are editable. This version is read-only.
        </div>
      ) : null}

      {mode === 'edit' && versionQuery.data ? (
        <div className="builder-grid">
          <BuilderFieldList
            fields={versionQuery.data.fields}
            selectedFieldId={selectedFieldId}
            orderedFieldIds={orderedFieldIds}
            editable={editable}
            isReorderDirty={isReorderDirty}
            isReordering={reorderMutation.isPending}
            onAddField={() => addFieldMutation.mutate()}
            onSelectField={setSelectedFieldId}
            onMoveUp={(fieldId) =>
              setOrderedFieldIds((previousIds) => moveId(previousIds, fieldId, -1))
            }
            onMoveDown={(fieldId) =>
              setOrderedFieldIds((previousIds) => moveId(previousIds, fieldId, 1))
            }
            onResetOrder={() =>
              setOrderedFieldIds(sortedFields.map((field) => field.id))
            }
            onSaveOrder={() => reorderMutation.mutate(orderedFieldIds)}
          />

          <BuilderFieldEditorPanel
            field={selectedField}
            editable={editable}
            isSaving={updateFieldMutation.isPending}
            isDeleting={deleteFieldMutation.isPending}
            onSave={(payload) => updateFieldMutation.mutate(payload)}
            onDelete={(fieldId) => deleteFieldMutation.mutate(fieldId)}
          />
        </div>
      ) : null}

      {mode === 'preview' && previewSchema ? (
        <section className="builder-preview-pane">
          <h2>Preview</h2>
          {previewSchema.fields.length === 0 ? (
            <p className="admin-empty">No fields to preview for this version.</p>
          ) : (
            <DynamicFormRenderer schema={previewSchema} mode="preview" disabled />
          )}
        </section>
      ) : null}

      {addFieldMutation.isError ? (
        <p className="admin-error">{getErrorMessage(addFieldMutation.error)}</p>
      ) : null}
      {updateFieldMutation.isError ? (
        <p className="admin-error">{getErrorMessage(updateFieldMutation.error)}</p>
      ) : null}
      {deleteFieldMutation.isError ? (
        <p className="admin-error">{getErrorMessage(deleteFieldMutation.error)}</p>
      ) : null}
      {reorderMutation.isError ? (
        <p className="admin-error">{getErrorMessage(reorderMutation.error)}</p>
      ) : null}
      {isAnyPendingMutation ? <p className="admin-info">Applying builder changes...</p> : null}
    </section>
  )
}

