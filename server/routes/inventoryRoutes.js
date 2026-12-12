const express = require('express')
const {
    addStock,
    getInventory,
    getProductBatches,
    writeOffExpiredStock
} = require('../controllers/inventoryController')

const router = express.Router()

router.post('/stock', addStock)
router.get('/', getInventory)
router.get('/:productId/batches', getProductBatches)
router.post('/batches/:batchId/write-off', writeOffExpiredStock)

module.exports = router
