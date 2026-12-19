const mongoose = require('mongoose')
const Product = require('../models/Product')
const Batch = require('../models/Batch')
const Sale = require('../models/Sales')
const StockActivity = require('../models/StockActivity')

const isValidObjectId = (id) => {
    return (
        mongoose.Types.ObjectId.isValid(id) &&
        String(new mongoose.Types.ObjectId(id)) === String(id)
    )
}

const roundMoney = (value) => Math.round(value * 100) / 100

const startOfToday = () => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return today
}

// 1. Create Sale
const createSale = async (req, res) => {
    const session = await mongoose.startSession()

    try {
        const {
            customerName,
            customerPhone = '',
            items,
            paymentMethod
        } = req.body

        if (
            typeof customerName !== 'string' ||
            !customerName.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Customer name is required'
            })
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Cart cannot be empty'
            })
        }

        if (!['Cash', 'UPI', 'Card'].includes(paymentMethod)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment method'
            })
        }

        if (typeof customerPhone !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Invalid customer phone'
            })
        }

        const requestedItems = new Map()

        for (const item of items) {
            if (
                !isValidObjectId(item.productId) ||
                !Number.isInteger(item.quantity) ||
                item.quantity <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid product or quantity'
                })
            }

            const productId = String(item.productId)

            requestedItems.set(
                productId,
                (requestedItems.get(productId) || 0) + item.quantity
            )
        }

        session.startTransaction()

        const saleItems = []
        let totalAmount = 0

        for (const [productId, quantity] of requestedItems) {
            const product = await Product.findById(productId).session(session)

            if (!product) {
                throw new Error('One or more products were not found')
            }

            if (product.quantity < quantity) {
                throw new Error(`Insufficient stock for ${product.name}`)
            }

            const batches = await Batch.find({
                product: productId,
                quantity: { $gt: 0 },
                expiryDate: { $gte: startOfToday() }
            })
                .sort({ receivedDate: 1, createdAt: 1 })
                .session(session)

            let remainingQuantity = quantity
            const batchAllocations = []

            for (const batch of batches) {
                if (remainingQuantity === 0) break

                const deductedQuantity = Math.min(
                    batch.quantity,
                    remainingQuantity
                )

                const updatedBatch = await Batch.updateOne(
                    {
                        _id: batch._id,
                        quantity: { $gte: deductedQuantity }
                    },
                    {
                        $inc: { quantity: -deductedQuantity }
                    },
                    { session }
                )

                if (updatedBatch.modifiedCount !== 1) {
                    throw new Error('Stock changed. Please try again.')
                }

                batchAllocations.push({
                    batch: batch._id,
                    quantity: deductedQuantity,
                    purchasePrice: batch.purchasePrice
                })

                remainingQuantity -= deductedQuantity
            }

            if (remainingQuantity > 0) {
                throw new Error(
                    `Insufficient valid batch stock for ${product.name}`
                )
            }

            const updatedProduct = await Product.updateOne(
                {
                    _id: productId,
                    quantity: { $gte: quantity }
                },
                {
                    $inc: { quantity: -quantity }
                },
                { session }
            )

            if (updatedProduct.modifiedCount !== 1) {
                throw new Error('Product stock changed. Please try again.')
            }
            await StockActivity.create([{
                product: productId,
                activity: 'Sold',
                quantity
            }], { session })

            const sellingPrice = product.sellingPrice
            const lineTotal = roundMoney(sellingPrice * quantity)

            saleItems.push({
                product: product._id,
                name: product.name,
                quantity,
                sellingPrice,
                lineTotal,
                batchAllocations
            })

            totalAmount += lineTotal
        }

        const invoiceId = `INV-${Date.now()}`

        const [sale] = await Sale.create([{
            invoiceId,
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim(),
            items: saleItems,
            totalAmount: roundMoney(totalAmount),
            paymentMethod,
            staff: req.user?.id || null
        }], { session })

        await session.commitTransaction()

        return res.status(201).json({
            success: true,
            message: 'Sale completed successfully',
            data: sale
        })

    } catch (error) {
        if (session.inTransaction()) {
            await session.abortTransaction()
        }

        const statusCode =
            error.name === 'ValidationError' ? 400 :
            error.code === 11000 ? 409 :
            error.message.includes('not found') ||
            error.message.includes('Insufficient') ||
            error.message.includes('changed') ? 400 : 500

        return res.status(statusCode).json({
            success: false,
            message: error.message || 'Failed to complete sale'
        })

    } finally {
        await session.endSession()
    }
}

// 2. Get All Sales - Owner
const getAllSales = async (req, res) => {
    try {
        const sales = await Sale.find()
            .sort({ saleDate: -1 })

        return res.status(200).json({
            success: true,
            count: sales.length,
            data: sales
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch sales'
        })
    }
}

// 3. Get Staff Sales - Staff
const getStaffSales = async (req, res) => {
    try {
        if (!req.user?.id) {
            return res.status(401).json({
                success: false,
                message: 'Staff authentication required'
            })
        }

        const sales = await Sale.find({
            staff: req.user.id
        }).sort({ saleDate: -1 })

        return res.status(200).json({
            success: true,
            count: sales.length,
            data: sales
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch staff sales'
        })
    }
}


          // 4. Get Individual Sale
const getSaleById = async (req, res) => {
    try {
        const { id } = req.params

        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid sale ID'
            })
        }

        const sale = await Sale.findById(id)

        if (!sale) {
            return res.status(404).json({
                success: false,
                message: 'Sale not found'
            })
        }

        // Staff can only access their own sales
        if (
            req.user.role === 'staff' &&
            sale.staff?.toString() !== req.user.id
        ) {
            return res.status(403).json({
                success: false,
                message: 'You do not have permission to view this sale'
            })
        }

        return res.status(200).json({
            success: true,
            data: sale
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch sale'
        })
    }
}

module.exports = {
    createSale,
    getAllSales,
    getStaffSales,
    getSaleById
}