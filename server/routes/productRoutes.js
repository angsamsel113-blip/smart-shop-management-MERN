const express = require('express')
const {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct
} = require('../controllers/productController')
const { protect, authorize } = require('../middleware/authMiddleware')

const router = express.Router()

// Both Owner and Staff
router.get('/', protect, getProducts)
router.get('/:id', protect, getProductById)

// Owner only
router.post('/', protect, authorize('owner'), createProduct)
router.put('/:id', protect, authorize('owner'), updateProduct)
router.delete('/:id', protect, authorize('owner'), deleteProduct)
module.exports = router
