require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const connectDB = require("./config/db");

connectDB();

const app = express();

/**
 * Allowed browser origins.
 * Set CLIENT_URL (comma separated) in production, e.g.
 * CLIENT_URL=https://my-app.com,https://www.my-app.com
 */
const allowedOrigins = (
  process.env.CLIENT_URL ||
  "http://localhost:5173,http://localhost:4173,http://localhost:3000"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Allow localhost and private-network origins so the app can be tested from
// phones/tablets on the same network without editing configuration.
const isLocalOrigin = (origin) =>
  /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\]|10(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2})(:\d+)?$/.test(
    origin
  );

app.use(
  cors({
    origin(origin, callback) {
      // Requests without an Origin header (curl, server-to-server, health
      // checks) are allowed. Browser origins must be explicitly permitted.
      if (!origin || allowedOrigins.includes(origin) || isLocalOrigin(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/tasks", require("./routes/taskRoutes"));
app.use("/api/users", require("./routes/userRoutes"));

// Unknown API route
app.use("/api", (req, res) => {
  res.status(404).json({ message: "API route not found" });
});

// Global error handler
// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  console.error("❌ Server Error:", error.message);

  if (error.name === "ValidationError") {
    return res.status(400).json({ message: error.message });
  }

  if (error.name === "CastError") {
    return res.status(400).json({ message: "Invalid resource id" });
  }

  res
    .status(error.status || 500)
    .json({ message: error.message || "Internal server error" });
});

const port = process.env.PORT || 5000;

app.listen(port, () =>
  console.log(`✅ Server running on http://localhost:${port}`)
);
