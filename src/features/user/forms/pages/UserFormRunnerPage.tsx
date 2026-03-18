import { useMemo, useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import { ApiHttpError, queryKeys } from '../../../../shared/api'
import { DynamicFormRenderer, mapUserCurrentFormToSchema } from '../../../../shared/form-engine'
import type { FormValue, FormValues } from '../../../../shared/form-engine'
import { notifySuccess } from '../../../../shared/ui/notifications'
import type { SubmitFormResponseDto } from '../../../../shared/types'
import { userFormsApi } from '../api/userFormsApi'
import '../../../admin/forms/pages/adminFormsPages.css'
import './userFormsPages.css'

function getErrorMessage(error: unknown) {
  if (error instanceof ApiHttpError) {
    return error.problem?.detail ?? error.problem?.title ?? error.message
  }

  if (error instanceof Error) {
    return error.message
  }

  return 'Unexpected error'
}

function isFilledValue(value: FormValue | undefined) {
  if (value === undefined || value === null) {
    return false
  }

  if (typeof value === 'string') {
    return value.trim().length > 0
  }

  if (Array.isArray(value)) {
    return value.length > 0
  }

  return true
}

export function UserFormRunnerPage() {
  const navigate = useNavigate()
  const { formCode: formCodeParam } = useParams()

  const [userId, setUserId] = useState('')
  const [userIdError, setUserIdError] = useState<string | null>(null)
  const [currentValues, setCurrentValues] = useState<FormValues>({})
  const [submitResult, setSubmitResult] = useState<SubmitFormResponseDto | null>(null)
  const [runnerKey, setRunnerKey] = useState(0)

  const formCode = formCodeParam?.trim() ?? ''
  const hasValidCode = formCode.length > 0

  const currentFormQuery = useQuery({
    queryKey: queryKeys.user.forms.current(formCode),
    queryFn: () => userFormsApi.getCurrentPublishedForm(formCode),
    enabled: hasValidCode,
  })

  const formSchema = useMemo(() => {
    if (!currentFormQuery.data) {
      return null
    }

    return mapUserCurrentFormToSchema(currentFormQuery.data)
  }, [currentFormQuery.data])

  const submitMutation = useMutation({
    mutationFn: (submissionData: FormValues) =>
      userFormsApi.submitForm(formCode, {
        userId: userId.trim(),
        submissionData,
      }),
    onSuccess: (response) => {
      setSubmitResult(response)
      notifySuccess('Form submitted successfully.')
    },
  })

  const completedCount = useMemo(() => {
    if (!formSchema) {
      return 0
    }

    return formSchema.fields.reduce((count, field) => {
      return isFilledValue(currentValues[field.name]) ? count + 1 : count
    }, 0)
  }, [currentValues, formSchema])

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
          <h1>Form Runner</h1>
          <p>Form code: <span className="numeric">{formCode}</span></p>
        </div>

        <button
          type="button"
          className="admin-button admin-button-ghost"
          onClick={() => navigate(`/forms/${formCode}/submissions`)}
        >
          Submission History
        </button>

        <button
          type="button"
          className="admin-button admin-button-ghost"
          onClick={() => navigate('/forms')}
        >
          Back to Forms
        </button>
      </header>

      {currentFormQuery.isLoading ? <p className="admin-info">Loading current published version...</p> : null}
      {currentFormQuery.isError ? (
        <p className="admin-error">{getErrorMessage(currentFormQuery.error)}</p>
      ) : null}

      {submitResult ? (
        <section className="user-submit-success">
          <h2>Submission Successful</h2>
          <p>
            Submission ID: <span className="numeric">{submitResult.submissionId}</span>
          </p>
          <p>
            Submitted for Form Version:{' '}
            <span className="numeric">{submitResult.formVersionId}</span>
          </p>
          <div className="admin-inline-actions">
            <button
              type="button"
              className="admin-button admin-button-primary"
              onClick={() => {
                setSubmitResult(null)
                setCurrentValues({})
                submitMutation.reset()
                setRunnerKey((previousKey) => previousKey + 1)
              }}
            >
              Submit Another Response
            </button>
            <button
              type="button"
              className="admin-button admin-button-ghost"
              onClick={() => navigate('/forms')}
            >
              Return to Forms
            </button>
          </div>
        </section>
      ) : null}

      {formSchema && !submitResult ? (
        <section className="admin-card user-runner-card">
          <header className="admin-subheader">
            <h2>{formSchema.formName}</h2>
            <p>
              Version <span className="numeric">{formSchema.versionNumber}</span> | Filled{' '}
              <span className="numeric">{completedCount}</span> /{' '}
              <span className="numeric">{formSchema.fields.length}</span>
            </p>
          </header>

          <label className="admin-form-field user-id-field">
            <span>User ID</span>
            <input
              value={userId}
              onChange={(event) => {
                setUserId(event.target.value)
                if (userIdError) {
                  setUserIdError(null)
                }
              }}
              placeholder="user-123"
            />
            {userIdError ? <small className="admin-error">{userIdError}</small> : null}
          </label>

          <DynamicFormRenderer
            key={`${formSchema.versionId}-${runnerKey}`}
            schema={formSchema}
            mode="runtime"
            disabled={submitMutation.isPending}
            submitLabel={submitMutation.isPending ? 'Submitting...' : 'Submit Response'}
            onValuesChange={(values) => setCurrentValues(values)}
            onSubmit={async (submissionData) => {
              if (userId.trim().length === 0) {
                setUserIdError('User ID is required before submission.')
                return
              }

              setUserIdError(null)
              await submitMutation.mutateAsync(submissionData)
            }}
          />

          {submitMutation.isError ? (
            <p className="admin-error">{getErrorMessage(submitMutation.error)}</p>
          ) : null}
        </section>
      ) : null}
    </section>
  )
}

