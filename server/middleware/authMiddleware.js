const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Protect routes using JWT authentication
const protect = async (req, res, next) => {
    try {
        // Get token from HTTP-only cookie
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Not authorized. Please log in."
            });
        }

        // Verify JWT
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Find user using ID stored in JWT
        const user = await User.findById(decoded.userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User account not found."
            });
        }

        // Check account status
        if (!user.isActive || !user.emailVerified) {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive or not verified."
            });
        }

        // Attach user information to request
        req.user = user;

        // Continue to the next middleware or route
        next();

    } catch (error) {
        console.error("Authentication error:", error.message);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token."
        });
    }
};

module.exports = { protect };