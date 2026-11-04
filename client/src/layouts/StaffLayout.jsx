import { NavLink, Outlet } from 'react-router-dom'

const staffLinks = [
  { to: '/staff/dashboard', label: 'Staff Dashboard' },
  { to: '/staff/billing', label: 'Billing / POS' },
  { to: '/staff/sales-history', label: 'Sales History' },
  { to: '/logout', label: 'Logout' },
]

function StaffLayout() {
  return (
    <div className="app">
      <aside className="sidebar sidebar--staff">
        <h2>Smart Shop</h2>
        <p className="sidebar__role">Staff</p>

        <nav aria-label="Staff navigation">
          {staffLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                isActive ? 'sidebar__link sidebar__link--active' : 'sidebar__link'
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="main-content">
        <header className="topbar topbar--staff">
          <div className="topbar__center">
            <h1 className="topbar__title">Staff Workspace</h1>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  )
}

export default StaffLayout
