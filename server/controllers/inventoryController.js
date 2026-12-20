const mongoose = require('mongoose')
const Product = require('../models/Product')
const Batch = require('../models/Batch')
const StockActivity = require('../models/StockActivity')
const { isLowStock, getAvailableStock } = require('../utils/stockUtils')

const isValidObjectId = (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return false
    }

    return String(new mongoose.Types.ObjectId(id)) === String(id)
}

const parseDateOnly = (value) => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return null
    }

    const [year, month, day] = value.split('-').map(Number)
    const date = new Date(year, month - 1, day)

    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return null
    }

    date.setHours(0, 0, 0, 0)
    return date
}

const startOfToday = () => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return today
}

const roundMoney = (value) => Math.round(value * 100) / 100

const withBatches = (product, batches) => ({
    ...product.toObject(),
    batches
})

const addStock = async (req, res) => {
    const session = await mongoose.startSession()

    try {
        const { product: productId, quantity, receivedDate, expiryDate, purchasePrice } = req.body

        if (!isValidObjectId(productId)) {
            return res.status(400).json({
                success: false,
                message: 'A valid product ID is required'
            })
        }

        if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Quantity must be a whole number greater than 0'
            })
        }

        const received = parseDateOnly(receivedDate)
        const expiry = parseDateOnly(expiryDate)

        if (!received || !expiry) {
            return res.status(400).json({
                success: false,
                message: 'Received date and expiry date are required in YYYY-MM-DD format'
            })
        }

        if (expiry < received) {
            return res.status(400).json({
                success: false,
                message: 'Expiry date cannot be before received date'
            })
        }

        if (typeof purchasePrice !== 'number' || !Number.isFinite(purchasePrice) || purchasePrice < 0) {
            return res.status(400).json({
                success: false,
                message: 'Purchase price must be a number greater than or equal to 0'
            })
        }

        session.startTransaction()

        const existingProduct = await Product.findById(productId).session(session)

        if (!existingProduct) {
            await session.abortTransaction()
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            })
        }
        const hasPreviousBatch = await Batch.exists({
            product: productId
        }).session(session)

        const [batch] = await Batch.create([{
            product: productId,
            quantity,
            receivedDate: received,
            expiryDate: expiry,
            purchasePrice
        }], { session })

        const product = await Product.findByIdAndUpdate(
            productId,
            { $inc: { quantity } },
            { new: true, session, runValidators: true }
        )

        if (!product) {
            await session.abortTransaction()
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            })
        }
        await StockActivity.create([{
            product: productId,
            activity: hasPreviousBatch ? 'Stock Increased' : 'Newly Added',
            quantity
        }], { session })

        await session.commitTransaction()

        return res.status(201).json({
            success: true,
            message: 'Stock added successfully',
            data: {
                batch,
                product
            }
        })
    } catch (error) {
        if (session.inTransaction()) {
            await session.abortTransaction()
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            })
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to add stock'
        })
    } finally {
        session.endSession()
    }
}

const getInventory = async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: 1 })
        const batches = await Batch.find().sort({ createdAt: 1 })
        const batchesByProduct = new Map()

        batches.forEach((batch) => {
            const key = String(batch.product)
            const productBatches = batchesByProduct.get(key) || []
            productBatches.push(batch)
            batchesByProduct.set(key, productBatches)
        })

        const data = products.map((product) =>
            withBatches(product, batchesByProduct.get(String(product._id)) || [])
        )

        return res.status(200).json({
            success: true,
            count: data.length,
            data
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch inventory'
        })
    }
}
const getLowStockProducts = async (req, res) => {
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
            .map((product) => {
                const productBatches =
                    batchesByProduct.get(String(product._id)) || []

                return {
                    ...withBatches(product, productBatches),
                    availableStock: getAvailableStock(
                        product,
                        productBatches
                    )
                }
            })

        return res.status(200).json({
            success: true,
            count: lowStockProducts.length,
            data: lowStockProducts
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch low stock products'
        })
    }
}

const getProductBatches = async (req, res) => {
    try {
        const { productId } = req.params

        if (!isValidObjectId(productId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID'
            })
        }

        const product = await Product.findById(productId)

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            })
        }

        const batches = await Batch.find({ product: productId }).sort({ createdAt: 1 })

        return res.status(200).json({
            success: true,
            data: withBatches(product, batches)
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch batch details'
        })
    }
}

const writeOffExpiredStock = async (req, res) => {
    const session = await mongoose.startSession()

    try {
        const { batchId } = req.params
        const { quantity } = req.body

        if (!isValidObjectId(batchId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid batch ID'
            })
        }

        if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Write-off quantity must be a whole number greater than 0'
            })
        }

        session.startTransaction()

        const batch = await Batch.findById(batchId).session(session)

        if (!batch) {
            await session.abortTransaction()
            return res.status(404).json({
                success: false,
                message: 'Batch not found'
            })
        }

        if (!(batch.expiryDate < startOfToday())) {
            await session.abortTransaction()
            return res.status(400).json({
                success: false,
                message: 'Only expired stock can be written off'
            })
        }

        if (quantity > batch.quantity) {
            await session.abortTransaction()
            return res.status(400).json({
                success: false,
                message: 'Write-off quantity cannot exceed the remaining batch quantity'
            })
        }

        const loss = roundMoney(quantity * batch.purchasePrice)
        const writeOffDate = new Date()

        const updatedBatch = await Batch.findOneAndUpdate(
            { _id: batchId, quantity: { $gte: quantity } },
            {
                $inc: {
                    quantity: -quantity,
                    writtenOffQuantity: quantity,
                    writeOffLoss: loss
                },
                $set: { writeOffDate },
                $push: {
                    writeOffs: {
                        quantity,
                        writeOffDate,
                        loss
                    }
                }
            },
            { new: true, session, runValidators: true }
        )

        if (!updatedBatch) {
            await session.abortTransaction()
            return res.status(400).json({
                success: false,
                message: 'Write-off quantity cannot exceed the remaining batch quantity'
            })
        }

        const product = await Product.findOneAndUpdate(
            { _id: batch.product, quantity: { $gte: quantity } },
            { $inc: { quantity: -quantity } },
            { new: true, session, runValidators: true }
        )

        if (!product) {
            await session.abortTransaction()
            return res.status(400).json({
                success: false,
                message: 'Product stock is lower than the write-off quantity'
            })
        }
        await StockActivity.create([{
            product: batch.product,
            activity: 'Stock Decreased',
            quantity
        }], { session })

        await session.commitTransaction()

        return res.status(200).json({
            success: true,
            message: 'Expired stock written off successfully',
            data: {
                batch: updatedBatch,
                product,
                writeOff: {
                    quantity,
                    writeOffDate,
                    loss
                }
            }
        })
    } catch (error) {
        if (session.inTransaction()) {
            await session.abortTransaction()
        }

        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            })
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to write off expired stock'
        })
    } finally {
        session.endSession()
    }
}

module.exports = {
    addStock,
    getInventory,
    getLowStockProducts,
    getProductBatches,
    writeOffExpiredStock
}
