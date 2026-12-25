const Product = require('../models/Product')
const Sale = require('../models/Sales')
const Batch = require('../models/Batch')

const ai = require('../config/gemini')
const getShopContext = async () => {
    const [products, recentSales, batches] = await Promise.all([
        Product.find()
            .select('name category sellingPrice quantity')
            .lean(),

        Sale.find()
            .sort({ saleDate: -1 })
            .limit(20)
            .select('items totalAmount saleDate')
            .lean(),

        Batch.find()
            .select('product quantity purchasePrice expiryDate')
            .populate('product', 'name')
            .lean()
    ])

    return {
        products,
        recentSales,
        batches
    }
}
const askAI = async (req, res) => {
    try {
        const { question } = req.body

        if (!question || !question.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Question is required'
            })
        }

        const shopContext = await getShopContext()

        const prompt = `
You are an AI Business Assistant for a retail shop.

Answer the owner's questions using the shop data provided below.

You can also answer general business-related questions.

If shop data is insufficient, clearly mention that.
Never invent sales figures, stock details or profits.

SHOP DATA:
${JSON.stringify(shopContext)}

OWNER'S QUESTION:
${question}
`

        const response = await ai.interactions.create({
            model: 'gemini-3.8-flash',
            input: prompt
        })

        return res.status(200).json({
            success: true,
            answer: response.output_text
        })

    } catch (error) {
        console.error('AI Assistant Error:', error)

        return res.status(500).json({
            success: false,
            message: 'AI Assistant is temporarily unavailable'
        })
    }
}
module.exports = { askAI }