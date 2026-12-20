const LOW_STOCK_LIMIT = 5

const getAvailableStock = (product, batches = []) => {
    if (batches.length === 0) {
        return product.quantity || 0
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const expiredBatches = batches.filter(
        batch =>
            batch.quantity > 0 &&
            batch.expiryDate &&
            new Date(batch.expiryDate) < today
    )

    if (expiredBatches.length > 0) {
        return null
    }

    const activeBatches = batches.filter(
        batch =>
            batch.quantity > 0 &&
            batch.expiryDate &&
            new Date(batch.expiryDate) >= today
    )

    return activeBatches.reduce(
        (total, batch) => total + batch.quantity,
        0
    )
}

const isLowStock = (product, batches = []) => {
    const stock = getAvailableStock(product, batches)

    return stock !== null &&
        stock > 0 &&
        stock <= LOW_STOCK_LIMIT
}

module.exports = {
    LOW_STOCK_LIMIT,
    getAvailableStock,
    isLowStock
}