import { Link } from 'react-router-dom'
import {
  getStockStatus,
  lowStockProducts,
} from '../../data/lowStockData'
import './OwnerLowStockPage.css'

function OwnerLowStockPage() {
  return (
    <section className="low-stock-page" aria-label="All low stock products">
      <div className="low-stock-page__header">
        <div>
          <h1>Low Stock</h1>
          <p>Showing all {lowStockProducts.length} low-stock products (sample data).</p>
        </div>
        <Link to="/owner/dashboard" className="low-stock-page__back">
          Back to Dashboard
        </Link>
      </div>

      <div className="low-stock-page__table-wrap">
        <table className="low-stock-page__table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Available Qty</th>
              <th>Minimum Stock</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {lowStockProducts.map((item) => {
              const status = getStockStatus(item.stock, item.threshold)

              return (
                <tr key={item.id}>
                  <td>{item.product}</td>
                  <td>
                    <span className="low-stock-page__qty">{item.stock} left</span>
                  </td>
                  <td>{item.threshold}</td>
                  <td>
                    <span
                      className={
                        status === 'Critical'
                          ? 'low-stock-page__status low-stock-page__status--critical'
                          : 'low-stock-page__status low-stock-page__status--low'
                      }
                    >
                      {status}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default OwnerLowStockPage
