import { Navigate, createBrowserRouter } from 'react-router-dom'
import { AdminLayout } from '../layouts/AdminLayout'
import { RootLayout } from '../layouts/RootLayout'
import { UserLayout } from '../layouts/UserLayout'
import { AdminBuilderPage } from '../../features/admin/builder/pages/AdminBuilderPage'
import { AdminFormDetailsPage } from '../../features/admin/forms/pages/AdminFormDetailsPage'
import { AdminFormsPage } from '../../features/admin/forms/pages/AdminFormsPage'
import { AdminLookupDetailsPage } from '../../features/admin/lookups/pages/AdminLookupDetailsPage'
import { AdminLookupsPage } from '../../features/admin/lookups/pages/AdminLookupsPage'
import { AdminVersionPreviewPage } from '../../features/admin/versions/pages/AdminVersionPreviewPage'
import { UserFormRunnerPage } from '../../features/user/forms/pages/UserFormRunnerPage'
import { UserFormsPage } from '../../features/user/forms/pages/UserFormsPage'
import { UserSubmissionDetailsPage } from '../../features/user/submissions/pages/UserSubmissionDetailsPage'
import { UserSubmissionsPage } from '../../features/user/submissions/pages/UserSubmissionsPage'

export const appRouter = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <Navigate to="/admin/forms" replace /> },
      {
        path: 'admin',
        element: <AdminLayout />,
        children: [
          { path: 'forms', element: <AdminFormsPage /> },
          { path: 'forms/:formId', element: <AdminFormDetailsPage /> },
          {
            path: 'forms/:formId/versions/:versionId/builder',
            element: <AdminBuilderPage />,
          },
          {
            path: 'forms/:formId/versions/:versionId/preview',
            element: <AdminVersionPreviewPage />,
          },
          { path: 'lookups', element: <AdminLookupsPage /> },
          { path: 'lookups/:lookupId', element: <AdminLookupDetailsPage /> },
        ],
      },
      {
        path: '/',
        element: <UserLayout />,
        children: [
          { path: 'forms', element: <UserFormsPage /> },
          { path: 'forms/:formCode', element: <UserFormRunnerPage /> },
          {
            path: 'forms/:formCode/submissions',
            element: <UserSubmissionsPage />,
          },
          {
            path: 'submissions/:submissionId',
            element: <UserSubmissionDetailsPage />,
          },
        ],
      },
    ],
  },
])
