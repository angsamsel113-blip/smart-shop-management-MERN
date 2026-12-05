import { useNavigate } from 'react-router-dom'
import './StaffDashboardPage.css';
function StaffDashboardPage() {
  const navigate = useNavigate()
    return (
      <div className="staff-dashboard">
        <header className="staff-dashboard__header">
          <div>
            
            <h1>Welcome back! Here's your daily overview.</h1>
          </div>
        </header>
    
        <div className="staff-dashboard__stats">
          
          <div className="staff-dashboard__card">
            <h3>Today's Sales</h3>
            <p>₹0.00</p>
          </div>
    
          <div className="staff-dashboard__card">
            <h3>Bills Completed</h3>
            <p>0</p>
          </div>
    
          <div className="staff-dashboard__card">
            <h3>Items Sold</h3>
            <p>0</p>
          </div>
        </div>
        <div className="staff-dashboard__transactions">
  <div className="staff-dashboard__section-header">
    <h2>Recent Transactions</h2>
    <button type="button" className="staff-dashboard__new-bill-btn" onClick={() => navigate('/staff/billing')}>
    + New Bill
  </button>
  </div>

  <div className="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Invoice ID</th>
          <th>Customer Name</th>
          <th>Total Amount</th>
          <th>Date</th>
        </tr>
      </thead>

      <tbody>
        {/* Recent sales will be displayed here */}
      </tbody>
    </table>
  </div>
</div>

      </div>
    
    
  )
}

export default StaffDashboardPage
