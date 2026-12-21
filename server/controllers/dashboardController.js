const StockActivity = require('../models/StockActivity')
const Sale = require('../models/Sales')
const Batch = require('../models/Batch')
const Product = require('../models/Product')
const { isLowStock, getAvailableStock } = require('../utils/stockUtils')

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
const getWeeklySales = async (req, res) => {
    try {
        const today = new Date()

        const startOfWeek = new Date(today)
        const day = today.getDay()

        const difference = day === 0 ? 6 : day - 1

        startOfWeek.setDate(today.getDate() - difference)
        startOfWeek.setHours(0, 0, 0, 0)

        const endOfWeek = new Date(startOfWeek)
        endOfWeek.setDate(startOfWeek.getDate() + 7)

        const sales = await Sale.aggregate([
            {
                $match: {
                    saleDate: {
                        $gte: startOfWeek,
                        $lt: endOfWeek
                    }
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: '%Y-%m-%d',
                            date: '$saleDate'
                        }
                    },
                    totalSales: { $sum: '$totalAmount' }
                }
            },
            {
                $sort: { _id: 1 }
            }
        ])

        const weeklySales = []

        for (let i = 0; i < 7; i++) {
            const date = new Date(startOfWeek)
            date.setDate(startOfWeek.getDate() + i)

            const dateString = date.toISOString().split('T')[0]

            const existingSale = sales.find(
                sale => sale._id === dateString
            )

            weeklySales.push({
                date: dateString,
                day: date.toLocaleDateString('en-US', {
                    weekday: 'short'
                }),
                totalSales: existingSale ? existingSale.totalSales : 0
            })
        }

        res.status(200).json({
            success: true,
            weeklySales
        })
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
}
const getLowStockPreview = async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: 1 })
        const batches = await Batch.find()

        const batchesByProduct = new Map()

        batches.forEach((batch) => {
            const key = String(batch.product)
            const productBatches = batchesByProduct.get(key) || []

            productBatches.push(batch)
            batchesByProduct.set(key, productBatches)
        })

        const lowStockProducts = products
            .filter((product) => {
                const productBatches =
                    batchesByProduct.get(String(product._id)) || []

                return isLowStock(product, productBatches)
            })
            .slice(0, 5)
            .map((product) => {
                const productBatches =
                    batchesByProduct.get(String(product._id)) || []

                return {
                    ...product.toObject(),
                    availableStock: getAvailableStock(
                        product,
                        productBatches
                    )
                }
            })

        res.status(200).json({
            success: true,
            count: lowStockProducts.length,
            data: lowStockProducts
        })
    } catch (error) {
        
        res.status(500).json({
            success: false,
            message: 'Failed to fetch low stock preview'
        })
    }
}
const getStaffDashboard = async (req, res) => {
    try {
        const today = new Date()

        const startOfDay = new Date(today)
        startOfDay.setHours(0, 0, 0, 0)

        const endOfDay = new Date(startOfDay)
        endOfDay.setDate(endOfDay.getDate() + 1)

        const [todaySales, recentTransactions] = await Promise.all([
            Sale.find({
                staff: req.user.id,
                saleDate: {
                    $gte: startOfDay,
                    $lt: endOfDay
                }
            }),

            Sale.find({
                staff: req.user.id
            })
                .sort({ saleDate: -1 })
                .limit(5)
                .select('invoiceId customerName totalAmount saleDate')
        ])

        const totalSales = todaySales.reduce(
            (total, sale) => total + sale.totalAmount,
            0
        )

        const billsCompleted = todaySales.length

        const itemsSold = todaySales.reduce(
            (total, sale) => {
                return total + sale.items.reduce(
                    (itemTotal, item) => itemTotal + item.quantity,
                    0
                )
            },
            0
        )

        res.status(200).json({
            success: true,
            dashboard: {
                todaySales: totalSales,
                billsCompleted,
                itemsSold,
                recentTransactions
            }
        })
    } catch (error) {
        console.error('Staff Dashboard Error:', error)

        res.status(500).json({
            success: false,
            message: 'Failed to fetch staff dashboard data'
        })
    }
}

module.exports = {
    getRecentStockActivities,
    getDashboardSummary,
    getWeeklySales,
    getLowStockPreview,
    getStaffDashboard
}