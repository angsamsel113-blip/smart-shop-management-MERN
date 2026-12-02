import './OwnerSalesReportPage.css'

function OwnerSalesReportPage() {
  return (
    <div className="sales-report-page">
      <header className="section-header">
        <h2>Sales Report</h2>
        <p>Manage your completed sales</p>
      </header>

      <div className="table-wrap section-table">
        <table>
          <thead>
            <tr>
              <th>Invoice ID</th>
              <th>Date</th>
              <th>Customer Name</th>
              <th>Items</th>
              <th>Total Amount</th>
              <th>Payment</th>
            </tr>
          </thead>

          <tbody>
            {/* Sales records will be displayed here */}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default OwnerSalesReportPage