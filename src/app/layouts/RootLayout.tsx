import { Outlet } from 'react-router-dom'

export function RootLayout() {
  return (
    <div className="app-shell" data-app="dynamic-form-generator">
      <Outlet />
    </div>
  )
}
