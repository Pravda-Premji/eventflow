const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const VerificationToken = require("../models/VerificationToken");
const { sendVerificationEmail } = require("../services/emailService");

// Register a new user
const registerUser = async (req, res) => {
    try {
        const { name, password } = req.body || {};

        // Validate name
        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid name."
            });
        }

        // Validate email
        if (typeof req.body?.email !== "string") {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address."
            });
        }

        const email = req.body.email.trim().toLowerCase();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address."
            });
        }

        // Validate password
        if (typeof password !== "string" || password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters long."
            });
        }

        // Check existing user
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        // Create user account
        const newUser = new User({
            name: name.trim(),
            email,
            password
        });

        await newUser.save();

        // Generate a secure random verification token
        const rawToken = crypto.randomBytes(32).toString("hex");

        // Hash the token before storing it
        const tokenHash = crypto
            .createHash("sha256")
            .update(rawToken)
            .digest("hex");

        // Store verification token in MongoDB
        await VerificationToken.create({
            userId: newUser._id,
            tokenHash,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
        });

        // Construct verification URL
        const verificationUrl =
            `${process.env.SERVER_URL || "http://localhost:5000"}` +
            `/api/auth/verify-email?token=${rawToken}`;

        // Send verification email
        try {
            await sendVerificationEmail(email, verificationUrl);

            return res.status(201).json({
                success: true,
                message: "Account created successfully. Please check your email to verify your account."
            });

        } catch (emailError) {
            console.error("Verification email could not be sent.");

            return res.status(201).json({
                success: true,
                message: "Account created, but the verification email could not be sent. Please request a new verification email."
            });
        }

    } catch (error) {
        console.error("Registration error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error during registration."
        });
    }
};


// Verify user's email
const verifyEmail = async (req, res) => {
    try {
        const { token } = req.query;

        if (typeof token !== "string" || !token) {
            return res.status(400).send("Verification token is missing.");
        }

        // Hash the received token
        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Find the token in MongoDB
        const verificationToken = await VerificationToken.findOne({
            tokenHash
        });

        if (!verificationToken) {
            return res.status(400).send("Invalid or already used verification link.");
        }

        // Check token expiry
        if (verificationToken.expiresAt <= new Date()) {
            await VerificationToken.deleteOne({ _id: verificationToken._id });

            return res.status(400).send("Verification link has expired.");
        }

        // Mark user's email as verified
        await User.findByIdAndUpdate(
            verificationToken.userId,
            { emailVerified: true }
        );

        // Delete used token
        await VerificationToken.deleteOne({
            _id: verificationToken._id
        });

        return res.status(200).send(
            "Your EventFlow email has been verified successfully!"
        );

    } catch (error) {
        console.error("Email verification error:", error);

        return res.status(500).send(
            "Server error during email verification."
        );
    }
};


// Login an existing user
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        // Validate email
        if (typeof email !== "string") {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedEmail || typeof password !== "string" || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and password."
            });
        }

        // Find user and explicitly include password
        const user = await User.findOne({
            email: normalizedEmail
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // Check account status
        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive."
            });
        }

        // Check email verification
        if (!user.emailVerified) {
            return res.status(403).json({
                success: false,
                message: "Please verify your email before logging in."
            });
        }

        // Compare entered password with stored hash
        const isPasswordCorrect =
            await user.comparePassword(password);

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // Check JWT secret configuration
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured.");
        }

        // Generate JWT
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
        );

        // Store JWT in HTTP-only cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error during login."
        });
    }
};

// Logout user
const logoutUser = async (req, res) => {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/"
        });

        return res.status(200).json({
            success: true,
            message: "Logout successful."
        });

    } catch (error) {
        console.error("Logout error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error during logout."
        });
    }
};
module.exports = {
    registerUser,
    verifyEmail,
    loginUser,
    logoutUser
};