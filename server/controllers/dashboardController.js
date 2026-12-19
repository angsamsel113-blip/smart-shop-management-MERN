const StockActivity = require('../models/StockActivity')

const getRecentStockActivities = async (req, res) => {
    try {
        const activities = await StockActivity.find()
            .populate('product', 'name')
            .sort({ date: -1 })
            .limit(5)

        res.status(200).json({
            success: true,
            count: activities.length,
            activities
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

module.exports = {
    getRecentStockActivities
}