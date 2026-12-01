import { Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import OwnerDashboard from './components/OwnerDashboard'
import OwnerLayout from './layouts/OwnerLayout'
import StaffLayout from './layouts/StaffLayout'
import LogoutPage from './pages/LogoutPage'
import OwnerCategoriesPage from './pages/owner/OwnerCategoriesPage'
import OwnerInventoryPage from './pages/owner/OwnerInventoryPage'
import OwnerLowStockPage from './pages/owner/OwnerLowStockPage'
import OwnerProductsPage from './pages/owner/OwnerProductsPage'
import OwnerSalesPage from './pages/owner/OwnerSalesPage'
import OwnerSalesReportPage from './pages/owner/OwnerSalesReportPage'
import OwnerSettingsPage from './pages/owner/OwnerSettingsPage'
import OwnerStockReportPage from './pages/owner/OwnerStockReportPage'
import StaffBillingPage from './pages/staff/StaffBillingPage'
import StaffDashboardPage from './pages/staff/StaffDashboardPage'
import StaffSalesHistoryPage from './pages/staff/StaffSalesHistoryPage'
import { ProductProvider } from './context/ProductContext'


function App() {
  return (
    <ProductProvider>
    <Routes>
      <Route path="/" element={<Navigate to="/owner/dashboard" replace />} />

      <Route path="/owner" element={<OwnerLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<OwnerDashboard />} />
        <Route path="products" element={<OwnerProductsPage />} />
        <Route path="inventory" element={<OwnerInventoryPage />} />
        <Route path="sales" element={<OwnerSalesPage />} />
        <Route path="sales-report" element={<OwnerSalesReportPage />} />
        <Route path="stock-report" element={<OwnerStockReportPage />} />
        <Route path="categories" element={<OwnerCategoriesPage />} />
        <Route path="settings" element={<OwnerSettingsPage />} />
        <Route path="low-stock" element={<OwnerLowStockPage />} />
      </Route>
      

      <Route path="/staff" element={<StaffLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<StaffDashboardPage />} />
        <Route path="billing" element={<StaffBillingPage />} />
        <Route path="sales-history" element={<StaffSalesHistoryPage />} />
      </Route>

      <Route path="/logout" element={<LogoutPage />} />
      <Route path="*" element={<Navigate to="/owner/dashboard" replace />} />
    </Routes>
    </ProductProvider>
    
  )
}

export default App
