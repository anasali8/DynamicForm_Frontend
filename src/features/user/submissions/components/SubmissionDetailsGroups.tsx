import type { SubmissionGroupDto } from '../../../../shared/types'

interface SubmissionDetailsGroupsProps {
  groups: SubmissionGroupDto[]
}

function formatRawValue(rawValue: unknown): string {
  if (rawValue === null || rawValue === undefined) {
    return ''
  }

  if (typeof rawValue === 'string') {
    return rawValue
  }

  if (typeof rawValue === 'number' || typeof rawValue === 'boolean') {
    return String(rawValue)
  }

  if (Array.isArray(rawValue)) {
    return rawValue.map((item) => String(item)).join(', ')
  }

  try {
    return JSON.stringify(rawValue)
  } catch {
    return String(rawValue)
  }
}

export function SubmissionDetailsGroups({ groups }: SubmissionDetailsGroupsProps) {
  if (groups.length === 0) {
    return <p className="admin-empty">No grouped field data returned for this submission.</p>
  }

  return (
    <div className="submission-groups-grid">
      {groups.map((group, groupIndex) => (
        <section key={`${group.groupKey ?? 'group'}-${groupIndex}`} className="submission-group-card">
          <header className="submission-group-header">
            <h3>{group.groupKey && group.groupKey.trim().length > 0 ? group.groupKey : 'General'}</h3>
          </header>

          <div className="submission-group-fields">
            {group.fields.map((field) => {
              const rawValueText = formatRawValue(field.rawValue)
              const showRawValue =
                rawValueText.length > 0 && rawValueText !== String(field.displayValue ?? '')

              return (
                <article key={`${field.name}-${field.order}`} className="submission-field-row">
                  <div>
                    <h4>{field.label}</h4>
                    <p>{field.displayValue || '-'}</p>
                    {showRawValue ? (
                      <small>
                        Raw: <span className="numeric">{rawValueText}</span>
                      </small>
                    ) : null}
                  </div>
                  <div className="submission-field-meta">
                    <span className="numeric">Type {field.type}</span>
                    {field.bindingKey ? <span>{field.bindingKey}</span> : null}
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}
