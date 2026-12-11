
const dns = require("dns");

dns.setServers(["8.8.8.8", "1.1.1.1"]);
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");

const app = express();

// CORS Configuration
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(express.json());

// Session Management - 30 Seconds Timeout
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    // Reset session expiry on each request
    rolling: true,

    // MongoDB Session Store
    store: MongoStore.create({
        mongoUrl: process.env.MONGO_URI,
        ttl: 30
    }),

    // Cookie Settings
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 10 * 1000
    }
}));

// Authentication Routes
app.use("/api/auth", authRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("User Authentication Server is Running!");
});

// Server Configuration
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
        console.log("Session Timeout: 30 Seconds");
    });
};

startServer();
