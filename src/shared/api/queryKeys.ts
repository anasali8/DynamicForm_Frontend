export interface PaginationKeyInput {
  pageNumber?: number
  pageSize?: number
}

function toPage(value: PaginationKeyInput) {
  return {
    pageNumber: value.pageNumber ?? 1,
    pageSize: value.pageSize ?? 10,
  }
}

export const queryKeys = {
  admin: {
    forms: {
      all: ['admin', 'forms'] as const,
      list: (query: PaginationKeyInput) =>
        ['admin', 'forms', 'list', toPage(query)] as const,
      detail: (formId: number) => ['admin', 'forms', 'detail', formId] as const,
    },
    versions: {
      all: ['admin', 'versions'] as const,
      list: (formId: number, query: PaginationKeyInput) =>
        ['admin', 'versions', 'list', formId, toPage(query)] as const,
      detail: (formId: number, versionId: number) =>
        ['admin', 'versions', 'detail', formId, versionId] as const,
    },
    builder: {
      all: ['admin', 'builder'] as const,
      versionDetail: (formId: number, versionId: number) =>
        ['admin', 'builder', 'version-detail', formId, versionId] as const,
      fields: (formId: number, versionId: number) =>
        ['admin', 'builder', 'fields', formId, versionId] as const,
    },
    lookups: {
      all: ['admin', 'lookups'] as const,
      list: (query: PaginationKeyInput) =>
        ['admin', 'lookups', 'list', toPage(query)] as const,
      detail: (lookupId: number) =>
        ['admin', 'lookups', 'detail', lookupId] as const,
      items: (lookupId: number) => ['admin', 'lookups', 'items', lookupId] as const,
    },
  },
  user: {
    forms: {
      all: ['user', 'forms'] as const,
      list: (query: PaginationKeyInput) =>
        ['user', 'forms', 'list', toPage(query)] as const,
      current: (formCode: string) => ['user', 'forms', 'current', formCode] as const,
    },
    submissions: {
      all: ['user', 'submissions'] as const,
      list: (
        formCode: string,
        query: PaginationKeyInput & { userId?: string },
      ) =>
        [
          'user',
          'submissions',
          'list',
          formCode,
          toPage(query),
          query.userId ?? null,
        ] as const,
      detail: (submissionId: number) =>
        ['user', 'submissions', 'detail', submissionId] as const,
    },
  },
} as const
