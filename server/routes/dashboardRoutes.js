const express = require('express')
const { getRecentStockActivities,getDashboardSummary,getWeeklySales,getLowStockPreview,getStaffDashboard} = require('../controllers/dashboardController')
const { protect, authorize } = require('../middleware/authMiddleware')

const router = express.Router()

router.get('/recent-stock-activities', protect, authorize('owner'), getRecentStockActivities)
router.get('/summary', protect, authorize('owner'), getDashboardSummary)
router.get('/weekly-sales',protect, authorize('owner'),getWeeklySales)
router.get('/low-stock',protect,authorize('owner'),getLowStockPreview)
router.get('/staff',protect,authorize('owner','staff'),getStaffDashboard)
module.exports = router