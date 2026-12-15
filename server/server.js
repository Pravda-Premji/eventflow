const cors = require("cors");
const cookieParser = require("cookie-parser");
const express = require("express");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
require("dotenv").config();

const app = express();
// Middleware
app.use(express.json());

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(cookieParser());
app.use("/api/auth", authRoutes);
const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
    res.send("Welcome to EventFlow API!");
});

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`EventFlow server is running on port ${PORT}`);
    });
};

startServer();

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "EventFlow API is running successfully!"
    });
});