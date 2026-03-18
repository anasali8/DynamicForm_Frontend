export const FieldType = {
  Text: 1,
  Number: 2,
  Date: 3,
  Select: 4,
  MultiSelect: 5,
  Checkbox: 6,
  Radio: 7,
  Textarea: 8,
  Email: 9,
  Phone: 10,
} as const

export type FieldType = (typeof FieldType)[keyof typeof FieldType]

export const FormVersionStatus = {
  Draft: 1,
  Published: 2,
  Archived: 3,
} as const

export type FormVersionStatus =
  (typeof FormVersionStatus)[keyof typeof FormVersionStatus]

export const OptionsMode = {
  Static: 1,
  Lookup: 2,
} as const

export type OptionsMode = (typeof OptionsMode)[keyof typeof OptionsMode]
