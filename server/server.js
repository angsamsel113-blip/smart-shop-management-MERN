require('dotenv').config()

const express = require('express')
const connectDB = require('./config/db')
const productRoutes = require('./routes/productRoutes')
const inventoryRoutes = require('./routes/inventoryRoutes')
const saleRoutes = require('./routes/saleRoutes')
const categoryRoutes = require('./routes/categoryRoutes')
const authRoutes = require('./routes/authRoutes')
const dashboardRoutes = require('./routes/dashboardRoutes')
const aiRoutes = require('./routes/aiRoutes')
const app = express()

app.use(express.json())
app.use('/api/products', productRoutes)
app.use('/api/inventory', inventoryRoutes)
app.use('/api/sales', saleRoutes)
app.use('/api/categories', categoryRoutes)
app.use('/api/auth',authRoutes)
app.use('/api/dashboard', dashboardRoutes)
app.use('/api/ai', aiRoutes)

const PORT = 5000

app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Welcome to Smart Shop Backend!'
    })
})

const startServer = async () => {
    await connectDB()

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`)
    })
}

startServer()