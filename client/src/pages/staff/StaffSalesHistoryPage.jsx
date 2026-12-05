import { useContext, useMemo, useState } from 'react'
import { ProductContext } from '../../context/ProductContext'
import './StaffSalesHistoryPage.css'

function StaffSalesHistoryPage() {
  const { sales } = useContext(ProductContext)

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedInvoice, setSelectedInvoice] = useState(null)

  const filteredSales = useMemo(() => {
    return sales.filter((sale) => {
      const matchesInvoice = sale.invoiceId
        .toLowerCase()
        .includes(searchTerm.toLowerCase())

      const matchesDate = selectedDate
        ? sale.date === new Date(selectedDate).toLocaleDateString()
        : true

      return matchesInvoice && matchesDate
    })
  }, [sales, searchTerm, selectedDate])

  return (
    <div className="staff-sales-history">
      <header className="staff-sales-history__header">
        <h1>Sales History</h1>
        <p>View your completed sales and invoices.</p>
      </header>

      <section className="staff-sales-history__content">
        <div className="staff-sales-history__toolbar">
          <input
            type="text"
            placeholder="Search by Invoice ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>

        <div className="staff-sales-history__table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Invoice ID</th>
                <th>Date</th>
                <th>Customer Name</th>
                <th>Items</th>
                <th>Total Amount</th>
                <th>Payment Method</th>
              </tr>
            </thead>

            <tbody>
              {filteredSales.length > 0 ? (
                filteredSales.map((sale) => (
                  <tr key={sale.invoiceId}>
                    <td>{sale.invoiceId}</td>
                    <td>{sale.date}</td>
                    <td>{sale.customerName}</td>
                    <td>
                      {sale.items.reduce(
                        (total, item) => total + item.quantity,
                        0
                      )}
                    </td>
                    <td>₹{sale.totalAmount.toFixed(2)}</td>
                    <td>{sale.paymentMethod}</td>
                    
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">No sales records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selectedInvoice && (
        <div className="staff-sales-history__invoice">
          <h2>Invoice Details</h2>
          <p>Invoice ID: {selectedInvoice.invoiceId}</p>
          <p>Date: {selectedInvoice.date}</p>
          <p>Customer: {selectedInvoice.customerName}</p>
          <p>Phone: {selectedInvoice.customerPhone || 'N/A'}</p>

          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>

          </table>


          
        </div>
      )}
    </div>
  )
}

export default StaffSalesHistoryPage