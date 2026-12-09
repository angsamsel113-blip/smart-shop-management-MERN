require('dotenv').config()

const express = require('express')
const connectDB = require('./config/db')

const app = express()

app.use(express.json())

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