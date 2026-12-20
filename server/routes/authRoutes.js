const express = require("express");
const router = express.Router();

const {
    registerUser,
    verifyEmail
} = require("../controllers/authController");

// Register a new user
router.post("/register", registerUser);

// Verify email address
router.get("/verify-email", verifyEmail);

module.exports = router;
