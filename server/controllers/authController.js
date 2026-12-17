const User = require('../models/User')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

// Login User
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            })
        }

        // Find user by email
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        })

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            })
        }

        // Compare password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        )

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            })
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        )

        return res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Login failed'
        })
    }
}

module.exports = { loginUser }

// Create Staff Account
const createStaff = async (req, res) => {
    try {
        const { name, email, password } = req.body

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Name, email and password are required'
            })
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain at least 8 characters'
            })
        }

        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        })

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'Email already exists'
            })
        }

        const hashedPassword = await bcrypt.hash(password, 12)

        const staff = await User.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password: hashedPassword,
            role: 'staff'
        })

        return res.status(201).json({
            success: true,
            message: 'Staff account created successfully',
            data: {
                id: staff._id,
                name: staff.name,
                email: staff.email,
                role: staff.role
            }
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to create staff account'
        })
    }
}
module.exports = {
    loginUser,
    createStaff
}