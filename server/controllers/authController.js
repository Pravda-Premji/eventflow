const User = require("../models/User");

const registerUser = async (req, res) => {
    try {
        const { name, password } = req.body;
        const email = req.body.email?.trim().toLowerCase();
        // Check required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide name, email and password."
            });
        }
        // Validate password length
        if (password.length < 8) {
            return res.status(400).json({
            success: false,
            message: "Password must be at least 8 characters long."
    });
}
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({
            success: false,
            message: "Please provide a valid email address."
    });
}

        // Check whether the user already exists
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        // Create a new user
        const newUser = new User({
            name,
            email,
            password
        });

        await newUser.save();

        // Send success response
        return res.status(201).json({
            success: true,
            message: "Account created successfully. Please verify your email."
        });

    } catch (error) {
        console.error("Registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error during registration."
        });
    }
};

module.exports = { registerUser };
