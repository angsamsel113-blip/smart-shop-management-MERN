const express = require('express')

const {
    addStock,
    getInventory,
    getLowStockProducts,
    getProductBatches,
    writeOffExpiredStock
} = require('../controllers/inventoryController')

const { protect, authorize } = require('../middleware/authMiddleware')

const router = express.Router()

// Owner only
router.post('/stock', protect, authorize('owner'), addStock)
router.get('/', protect, authorize('owner'), getInventory)
router.get('/:productId/batches', protect, authorize('owner'), getProductBatches)
router.post('/batches/:batchId/write-off', protect, authorize('owner'), writeOffExpiredStock)
router.get('/low-stock',protect, authorize('owner'),getLowStockProducts)

module.exports = router