import { Link } from 'react-router-dom'

function LogoutPage() {
  return (
    <div className="app app--centered">
      <section className="placeholder-page logout-page" aria-label="Logout">
        <div className="placeholder-page__card">
          <h1>Logout</h1>
          <p>
            Authentication is not implemented yet. This is a UI placeholder only.
            Frontend navigation does not enforce real security.
          </p>
          <div className="logout-page__actions">
            <Link to="/owner/dashboard" className="logout-page__link">
              Continue as Owner (UI)
            </Link>
            <Link to="/staff/dashboard" className="logout-page__link logout-page__link--secondary">
              Continue as Staff (UI)
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default LogoutPage
