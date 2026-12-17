const express = require('express')

const {
    createSale,
    getAllSales,
    getStaffSales,
    getSaleById
} = require('../controllers/saleController')

const { protect, authorize } = require('../middleware/authMiddleware')

const router = express.Router()

// Owner and Staff can create sales
router.post('/', protect, authorize('owner', 'staff'), createSale)

// Owner only
router.get('/', protect, authorize('owner'), getAllSales)

// Staff only
router.get('/staff', protect, authorize('staff'), getStaffSales)

// Individual Sale
router.get('/:id', protect, getSaleById)

module.exports = router