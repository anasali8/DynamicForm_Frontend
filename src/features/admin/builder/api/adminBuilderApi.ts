import { httpClient } from '../../../../shared/api'
import type {
  AddFieldRequest,
  FormFieldDto,
  FormVersionDetailDto,
  ReorderFieldsRequest,
  UpdateFieldRequest,
} from '../../../../shared/types'

export const adminBuilderApi = {
  getVersionDetail(formId: number, versionId: number) {
    return httpClient.get<FormVersionDetailDto>(
      `/api/admin/forms/${formId}/versions/${versionId}`,
    )
  },

  addField(formId: number, versionId: number, payload: AddFieldRequest) {
    return httpClient.post<FormFieldDto, AddFieldRequest>(
      `/api/admin/forms/${formId}/versions/${versionId}/fields`,
      payload,
    )
  },

  updateField(
    formId: number,
    versionId: number,
    fieldId: number,
    payload: UpdateFieldRequest,
  ) {
    return httpClient.put<FormFieldDto, UpdateFieldRequest>(
      `/api/admin/forms/${formId}/versions/${versionId}/fields/${fieldId}`,
      payload,
    )
  },

  deleteField(formId: number, versionId: number, fieldId: number) {
    return httpClient.delete<boolean>(
      `/api/admin/forms/${formId}/versions/${versionId}/fields/${fieldId}`,
    )
  },

  reorderFields(formId: number, versionId: number, payload: ReorderFieldsRequest) {
    return httpClient.put<FormFieldDto[], ReorderFieldsRequest>(
      `/api/admin/forms/${formId}/versions/${versionId}/fields/reorder`,
      payload,
    )
  },
}
