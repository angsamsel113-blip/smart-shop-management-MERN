const express = require('express')
const { getRecentStockActivities } = require('../controllers/dashboardController')
const { protect, authorize } = require('../middleware/authMiddleware')

const router = express.Router()

router.get('/recent-stock-activities', protect, authorize('owner'), getRecentStockActivities)

module.exports = router