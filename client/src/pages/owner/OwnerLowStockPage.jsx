import { Link } from 'react-router-dom'
import { useContext } from 'react'
import { ProductContext } from '../../context/ProductContext'
import './OwnerLowStockPage.css'

function OwnerLowStockPage() {
  const { products } = useContext(ProductContext)

const lowStockProducts = products.filter(
  (product) => product.quantity > 0 && product.quantity <= 5
)
  return (
    <section className="low-stock-page" aria-label="All low stock products">
      <div className="low-stock-page__header">
        <div>
          <h1>Low Stock</h1>
          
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
            {lowStockProducts.map((product) => {
              

              
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>
                    <span className="low-stock-page__qty">{product.quantity} left</span>
                  </td>
                  <td>5</td>
                  <td>
                  <span className="low-stock-page__status low-stock-page__status--low">
                              Low Stock
                        </span>
                  </td>
                </tr>
              
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default OwnerLowStockPage
