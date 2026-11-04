import { NavLink, Outlet, useLocation } from 'react-router-dom'

const ownerLinks = [
  { to: '/owner/dashboard', label: 'Dashboard' },
  { to: '/owner/products', label: 'Products' },
  { to: '/owner/inventory', label: 'Inventory' },
  { to: '/owner/sales', label: 'Sales' },
  { to: '/owner/sales-report', label: 'Sales Report' },
  { to: '/owner/stock-report', label: 'Stock Report' },
  { to: '/owner/categories', label: 'Categories' },
  { to: '/owner/settings', label: 'Settings' },
  { to: '/logout', label: 'Logout' },
]

function OwnerLayout() {
  const location = useLocation()
  const showAskAI = location.pathname === '/owner/dashboard'

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>Smart Shop</h2>
        <p className="sidebar__role">Owner</p>

        <nav aria-label="Owner navigation">
          {ownerLinks.map((link) => (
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
        <header className="topbar">
          <div className="topbar__center">
            {showAskAI ? (
              <button type="button" className="ask-ai-btn">
                Ask AI Assistant
              </button>
            ) : null}
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  )
}

export default OwnerLayout
