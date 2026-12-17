const express = require('express')

const { loginUser, createStaff } = require('../controllers/authController')

const { protect, authorize } = require('../middleware/authMiddleware')

const router = express.Router()

router.post('/login', loginUser)

// Owner only
router.post('/staff', protect, authorize('owner'), createStaff)

module.exports = router