const pool = require("../db/database");
const { nanoid } = require("nanoid");
const redisClient = require("../config/redis");

exports.getUserUrls = async (req, res) => {
  try {
    const userId = req.user.userId;

    const result = await pool.query(
      "SELECT * FROM urls WHERE user_id = $1 ORDER BY created_at DESC",
      [userId]
    );

    res.json({
      urls: result.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.createShortUrl = async (req, res) => {
  try {
    const { original_url } = req.body;
    const userId = req.user.userId; // from JWT

    if (!original_url) {
      return res.status(400).json({ error: "URL is required" });
    }

    const shortCode = nanoid(6);

    const result = await pool.query(
      `INSERT INTO urls (short_code, original_url, user_id)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [shortCode, original_url, userId]
    );

    return res.status(201).json({
      short_url: `http://localhost:3000/${shortCode}`,
      data: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal server error" });
  }
};


// redirect 
exports.redirectUrl = async (req, res) => {
  try {
    const { shortCode } = req.params;

    // 🔥 1. Check Redis (cache)
    const cachedUrl = await redisClient.get(shortCode);

    if (cachedUrl) {
      console.log("CACHE HIT ⚡");

      // update clicks
      await pool.query(
        "UPDATE urls SET clicks = clicks + 1 WHERE short_code = $1",
        [shortCode]
      );

      return res.redirect(cachedUrl);
    }

    console.log("CACHE MISS 🐢");

    // 🔥 2. Get from DB
    const result = await pool.query(
      "SELECT * FROM urls WHERE short_code = $1",
      [shortCode]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "URL not found" });
    }

    const url = result.rows[0];

    // 🔥 3. Store in Redis
    await redisClient.set(shortCode, url.original_url, {
      EX: 3600, // 1 hour expiry
    });

    // 🔥 4. Update clicks
    await pool.query(
      "UPDATE urls SET clicks = clicks + 1 WHERE short_code = $1",
      [shortCode]
    );

    // 🔥 5. Redirect
    return res.redirect(url.original_url);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};