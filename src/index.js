require("dotenv").config();
require("./config/redis");
const express = require("express");
const cors = require("cors");
const pool = require("./db/database");
const limiter = require("./middleware/rateLimiter");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(limiter);
app.use(cors());

//routes
const urlRoutes = require("./routes/urlRoutes");
const authRoutes = require("./routes/authRoutes");



app.use("/api/url", urlRoutes);
app.use("/api/auth", authRoutes);
app.use("/", urlRoutes);


// 🔥 DB TEST ROUTE
app.get("/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({
      message: "DB connected",
      time: result.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "DB connection failed" });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});