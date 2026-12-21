const express = require("express");
const router = express.Router();

const {
    registerUser,
    verifyEmail,
    loginUser,
    logoutUser
} = require("../controllers/authController");

// Register a new user
router.post("/register", registerUser);

// Verify email address
router.get("/verify-email", verifyEmail);

router.post("/login", loginUser);

router.post("/logout", logoutUser);

module.exports = router;
