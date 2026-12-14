const express = require('express')

const {
    createSale,
    getAllSales,
    getStaffSales,
    getSaleById
} = require('../controllers/saleController')

const router = express.Router()

router.post('/', createSale)
router.get('/',getAllSales)
router.get('/staff',getStaffSales)

router.get('/:id', getSaleById)

module.exports = router