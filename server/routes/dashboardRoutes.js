const express = require('express')
const { getRecentStockActivities,getDashboardSummary } = require('../controllers/dashboardController')
const { protect, authorize } = require('../middleware/authMiddleware')

const router = express.Router()

router.get('/recent-stock-activities', protect, authorize('owner'), getRecentStockActivities)
router.get('/summary', protect, authorize('owner'), getDashboardSummary)

module.exports = router