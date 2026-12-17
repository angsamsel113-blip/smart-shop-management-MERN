const Category = require('../models/Category')

// 1. Create Category
const createCategory = async (req, res) => {
    try {
        const { name } = req.body

        if (typeof name !== 'string' || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Category name is required'
            })
        }

        const existingCategory = await Category.findOne({
            name: name.trim()
        })

        if (existingCategory) {
            return res.status(409).json({
                success: false,
                message: 'Category already exists'
            })
        }

        const category = await Category.create({
            name: name.trim()
        })

        return res.status(201).json({
            success: true,
            message: 'Category created successfully',
            data: category
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to create category'
        })
    }
}

// 2. Get All Categories
const getCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ name: 1 })

        return res.status(200).json({
            success: true,
            count: categories.length,
            data: categories
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch categories'
        })
    }
}

module.exports = {
    createCategory,
    getCategories
}