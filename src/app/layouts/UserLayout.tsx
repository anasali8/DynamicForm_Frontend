import { NavLink, Outlet, useLocation } from 'react-router-dom'

interface UserNavLink {
  to: string
  label: string
}

function getContextualFormCode(pathname: string): string | null {
  const formPathMatch = pathname.match(/^\/forms\/([^/]+)/)
  if (!formPathMatch || formPathMatch.length < 2) {
    return null
  }

  return decodeURIComponent(formPathMatch[1])
}

export function UserLayout() {
  const { pathname } = useLocation()
  const activeFormCode = getContextualFormCode(pathname)

  const userNavLinks: UserNavLink[] = [{ to: '/forms', label: 'Forms Catalog' }]
  if (activeFormCode) {
    userNavLinks.push({
      to: `/forms/${activeFormCode}/submissions`,
      label: 'Submission History',
    })
  }

  return (
    <main className="app-layout" data-area="user">
      <div className="portal-frame">
        <aside className="portal-sidebar">
          <div className="portal-brand">
            <strong>Dynamic Form</strong>
            <span>User Portal</span>
          </div>

          <nav className="portal-nav" aria-label="User navigation">
            {userNavLinks.map((link) => (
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
            <NavLink to="/admin/forms" className="portal-nav-link">
              Switch to Admin Portal
            </NavLink>
          </div>
        </aside>

        <section className="portal-main">
          <header className="portal-topbar">
            <span className="portal-breadcrumb">User Workspace</span>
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
