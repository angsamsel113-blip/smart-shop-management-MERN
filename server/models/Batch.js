const mongoose = require('mongoose')

const writeOffSchema = new mongoose.Schema({
    quantity: {
        type: Number,
        required: true,
        min: 1
    },
    writeOffDate: {
        type: Date,
        required: true
    },
    loss: {
        type: Number,
        required: true,
        min: 0
    }
}, { _id: false })

const batchSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 0
    },
    receivedDate: {
        type: Date,
        required: true
    },
    expiryDate: {
        type: Date,
        required: true
    },
    purchasePrice: {
        type: Number,
        required: true,
        min: 0
    },
    writtenOffQuantity: {
        type: Number,
        default: 0,
        min: 0
    },
    writeOffDate: {
        type: Date
    },
    writeOffLoss: {
        type: Number,
        default: 0,
        min: 0
    },
    writeOffs: {
        type: [writeOffSchema],
        default: []
    }
}, {
    timestamps: true
})

const Batch = mongoose.model('Batch', batchSchema)

module.exports = Batch
