const express = require("express");
const router = express.Router();
const {
  getAllStories,
  getStoryById,
  toggleBookmark,
  getBookmarkedStories
} = require("../controllers/storycontroller.js");
const { protect } = require("../auth/authmiddleware.js");

// Optional auth middleware - attaches user if token present but doesn't block
const optionalAuth = async (req, res, next) => {
  const jwt = require("jsonwebtoken");
  const User = require("../models/User.js");

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      const token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select("-password");
    } catch {
      req.user = null;
    }
  }
  next();
};

router.get("/", optionalAuth, getAllStories);
router.get("/bookmarks", protect, getBookmarkedStories);

// ✅ FIR dynamic route
router.get("/:id", optionalAuth, getStoryById);

router.post("/:id/bookmark", protect, toggleBookmark);

module.exports = router;