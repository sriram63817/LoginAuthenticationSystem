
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

// Trust Render proxy for secure cookies
app.set("trust proxy", 1);

// CORS Configuration
app.use(cors({
    origin: [
        "http://localhost:5173",
        "https://localhost",
        "capacitor://localhost"
    ],
    credentials: true
}));

app.use(express.json());

// Session Management
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    rolling: true,

    store: MongoStore.create({
        mongoUrl: process.env.MONGO_URI,
        ttl: 30
    }),

    cookie: {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: 30 * 1000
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
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log("Session Timeout: 30 Seconds");
        });
    } catch (error) {
        console.error("Server startup failed:", error);
    }
};

startServer();
