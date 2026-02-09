const users = require('../model/userModel')
const jwt = require('jsonwebtoken')

// REGISTER API
exports.registerController = async (req, res) => {
    console.log("Inside registerController");
    const { username, email, password } = req.body
    console.log(username, email, password);

    try {
        // Validation
        if (!username || !email || !password) {
            return res.status(400).json("All fields are required")
        }

        // Check if email already exists
        const existingUser = await users.findOne({ email })
        
        if (existingUser) {
            return res.status(409).json("User already exists... please login")
        }

        // Create new user with plain text password
        const newUser = new users({
            username,
            email,
            password  // Store plain text (no bcrypt)
        })

        await newUser.save()
        res.status(201).json("User registered successfully")

    } catch (error) {
        console.log(error);
        res.status(500).json("Server error during registration")
    }
}

// LOGIN API
exports.loginController = async (req, res) => {
    console.log("Inside loginController");
    const { email, password } = req.body
    console.log(email, password);

    try {
        // Validation
        if (!email || !password) {
            return res.status(400).json("Email and password are required")
        }

        // Check if user exists
        const existingUser = await users.findOne({ email })

        if (!existingUser) {
            return res.status(404).json("Account does not exist! Please register...")
        }

        // Compare plain text password
        if (password !== existingUser.password) {
            return res.status(401).json("Incorrect Email / Password")
        }

        // Generate JWT token
        const token = jwt.sign(
            { userMail: existingUser.email, role: existingUser.role },
            process.env.JWTSECRET || "your_secret_key_here",
            { expiresIn: "7d" }
        )

        res.status(200).json({
            user: existingUser,
            token
        })

    } catch (error) {
        console.log(error);
        res.status(500).json("Server error during login")
    }
}

