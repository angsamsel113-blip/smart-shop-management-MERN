const express = require('express')
const { getRecentStockActivities,getDashboardSummary,getWeeklySales } = require('../controllers/dashboardController')
const { protect, authorize } = require('../middleware/authMiddleware')

const router = express.Router()

router.get('/recent-stock-activities', protect, authorize('owner'), getRecentStockActivities)
router.get('/summary', protect, authorize('owner'), getDashboardSummary)
router.get('/weekly-sales',protect, authorize('owner'),getWeeklySales)

module.exports = router