require('dotenv').config()

const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const connectDB = require('../config/db')
const User = require('../models/User')


const createOwner = async () => {
    try {
        await connectDB()

        // Check whether an owner already exists
        const existingOwner = await User.findOne({ role: 'owner' })

        if (existingOwner) {
            console.log('Owner account already exists')
            return
        }

        const name = process.env.OWNER_NAME
        const email = process.env.OWNER_EMAIL
        const password = process.env.OWNER_PASSWORD

        if (!name || !email || !password) {
            throw new Error('Owner details are missing in .env')
        }

        if (password.length < 8) {
            throw new Error('Owner password must contain at least 8 characters')
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12)

        // Create Owner
        await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'owner'
        })

        console.log('Owner account created successfully!')

    } catch (error) {
        console.error('Owner creation failed:', error.message)

    } finally {
        await mongoose.disconnect()
    }
}

createOwner()
