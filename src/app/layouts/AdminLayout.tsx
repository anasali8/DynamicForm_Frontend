import { NavLink, Outlet } from 'react-router-dom'

const adminNavLinks = [
  { to: '/admin/forms', label: 'Forms' },
  { to: '/admin/lookups', label: 'Lookup Tables' },
]

export function AdminLayout() {
  return (
    <main className="app-layout" data-area="admin">
      <div className="portal-frame">
        <aside className="portal-sidebar">
          <div className="portal-brand">
            <strong>Dynamic Form</strong>
            <span>Admin Portal</span>
          </div>

          <nav className="portal-nav" aria-label="Admin navigation">
            {adminNavLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  isActive ? 'portal-nav-link active' : 'portal-nav-link'
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="portal-sidebar-footer">
            <NavLink to="/forms" className="portal-nav-link">
              Switch to User Portal
            </NavLink>
          </div>
        </aside>

        <section className="portal-main">
          <header className="portal-topbar">
            <span className="portal-breadcrumb">Admin Workspace</span>
            <div className="portal-switcher" aria-label="Portal switcher">
              <NavLink
                to="/admin/forms"
                className={({ isActive }) =>
                  isActive ? 'portal-switch-link active' : 'portal-switch-link'
                }
              >
                Admin
              </NavLink>
              <NavLink
                to="/forms"
                className={({ isActive }) =>
                  isActive ? 'portal-switch-link active' : 'portal-switch-link'
                }
              >
                User
              </NavLink>
            </div>
          </header>

          <div className="portal-content">
            <Outlet />
          </div>
        </section>
      </div>
    </main>
  )
}
