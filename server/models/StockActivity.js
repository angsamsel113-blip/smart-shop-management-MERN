const mongoose = require('mongoose')

const stockActivitySchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    activity: {
        type: String,
        enum: [
            'Newly Added',
            'Stock Increased',
            'Sold',
            'Stock Decreased'
        ],
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    date: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true })

const StockActivity = mongoose.model('StockActivity', stockActivitySchema)

module.exports = StockActivity