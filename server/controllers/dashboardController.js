const StockActivity = require('../models/StockActivity')
const Sale = require('../models/Sales')
const Batch = require('../models/Batch')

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

const getDashboardSummary = async (req, res) => {
    try {
        const [totalSales, revenueResult, costResult, lossResult] =
            await Promise.all([
                Sale.countDocuments(),

                Sale.aggregate([
                    {
                        $group: {
                            _id: null,
                            totalRevenue: { $sum: '$totalAmount' }
                        }
                    }
                ]),

                Sale.aggregate([
                    { $unwind: '$items' },
                    {
                        $unwind: {
                            path: '$items.batchAllocations',
                            preserveNullAndEmptyArrays: true
                        }
                    },
                    {
                        $group: {
                            _id: null,
                            totalCost: {
                                $sum: {
                                    $multiply: [
                                        {
                                            $ifNull: [
                                                '$items.batchAllocations.quantity',
                                                0
                                            ]
                                        },
                                        {
                                            $ifNull: [
                                                '$items.batchAllocations.purchasePrice',
                                                0
                                            ]
                                        }
                                    ]
                                }
                            }
                        }
                    }
                ]),

                Batch.aggregate([
                    {
                        $group: {
                            _id: null,
                            totalLoss: { $sum: '$writeOffLoss' }
                        }
                    }
                ])
            ])

        const totalRevenue = revenueResult[0]?.totalRevenue || 0
        const totalCost = costResult[0]?.totalCost || 0
        const totalLoss = lossResult[0]?.totalLoss || 0

        const totalProfit = totalRevenue - totalCost

        res.status(200).json({
            success: true,
            summary: {
                totalSales,
                totalRevenue,
                totalProfit,
                totalLoss
            }
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

module.exports = {
    getRecentStockActivities,
    getDashboardSummary
}