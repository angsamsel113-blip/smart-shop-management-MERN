const express = require('express')

const {
    createCategory,
    getCategories
} = require('../controllers/categoryController')

const { protect, authorize } = require('../middleware/authMiddleware')

const router = express.Router()

// Owner and Staff can view categories
router.get('/', protect, authorize('owner', 'staff'), getCategories)

// Owner only can add categories
router.post('/', protect, authorize('owner'), createCategory)

module.exports = router