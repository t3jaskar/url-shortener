const express = require("express");
const router = express.Router();

const { createShortUrl, getUserUrls, redirectUrl } = require("../controllers/urlController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/shorten", authMiddleware, createShortUrl);
router.get("/my-urls", authMiddleware, getUserUrls);
router.get("/:shortCode", redirectUrl);

module.exports = router;