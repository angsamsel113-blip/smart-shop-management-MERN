const express = require('express')

const { askAI } = require('../controllers/aiController')
const { protect, authorize } = require('../middleware/authMiddleware')

const router = express.Router()

// Owner only
router.post('/', protect, authorize('owner'), askAI)

module.exports = router