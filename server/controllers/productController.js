const mongoose = require('mongoose')
const Product = require('../models/Product')

const isValidObjectId = (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return false
    }

    return String(new mongoose.Types.ObjectId(id)) === String(id)
}

const createProduct = async (req, res) => {
    try {
        const { name, category, sellingPrice } = req.body

        if (typeof name !== 'string' || name.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'Product name is required'
            })
        }

        if (typeof category !== 'string' || category.trim() === '') {
            return res.status(400).json({
                success: false,
                message: 'Category is required'
            })
        }

        if (typeof sellingPrice !== 'number' || !Number.isFinite(sellingPrice) || sellingPrice < 0) {
            return res.status(400).json({
                success: false,
                message: 'Selling price is required and must be a number greater than or equal to 0'
            })
        }

        const product = await Product.create({
            name: name.trim(),
            category: category.trim(),
            sellingPrice,
            quantity: 0
        })

        return res.status(201).json({
            success: true,
            message: 'Product created successfully',
            data: product
        })
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            })
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to create product'
        })
    }
}

const getProducts = async (req, res) => {
    try {
        const products = await Product.find()

        return res.status(200).json({
            success: true,
            count: products.length,
            data: products
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch products'
        })
    }
}

const getProductById = async (req, res) => {
    try {
        const { id } = req.params

        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID'
            })
        }

        const product = await Product.findById(id)

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            })
        }

        return res.status(200).json({
            success: true,
            data: product
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch product'
        })
    }
}

const updateProduct = async (req, res) => {
    try {
        const { id } = req.params

        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID'
            })
        }

        const { name, category, sellingPrice } = req.body
        const updates = {}

        if (name !== undefined) {
            if (typeof name !== 'string' || name.trim() === '') {
                return res.status(400).json({
                    success: false,
                    message: 'Name must be a non-empty string'
                })
            }

            updates.name = name.trim()
        }

        if (category !== undefined) {
            if (typeof category !== 'string' || category.trim() === '') {
                return res.status(400).json({
                    success: false,
                    message: 'Category must be a non-empty string'
                })
            }

            updates.category = category.trim()
        }

        if (sellingPrice !== undefined) {
            if (typeof sellingPrice !== 'number' || !Number.isFinite(sellingPrice) || sellingPrice < 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Selling price must be a number greater than or equal to 0'
                })
            }

            updates.sellingPrice = sellingPrice
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Provide at least one of name, category, or sellingPrice to update'
            })
        }

        const product = await Product.findByIdAndUpdate(
            id,
            { $set: updates },
            { new: true, runValidators: true }
        )

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            })
        }

        return res.status(200).json({
            success: true,
            message: 'Product updated successfully',
            data: product
        })
    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            })
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to update product'
        })
    }
}

const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params

        if (!isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid product ID'
            })
        }

        const product = await Product.findByIdAndDelete(id)

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            })
        }

        return res.status(200).json({
            success: true,
            message: 'Product deleted successfully',
            data: product
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to delete product'
        })
    }
}

module.exports = {
    createProduct,
    getProducts,
    getProductById,
    updateProduct,
    deleteProduct
}
