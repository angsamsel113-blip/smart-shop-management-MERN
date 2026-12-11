const mongoose = require('mongoose')

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    category: {
        type: String,
        required: true
    },

    sellingPrice: {
        type: Number,
        required: true,
        min: 0
    },

    quantity: {
        type: Number,
        default: 0,
        min: 0
    }
}, {
    timestamps: true
})

const Product = mongoose.model('Product', productSchema)

module.exports = Product