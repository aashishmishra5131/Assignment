const express = require("express");
const router = express.Router();
const { register, login, getProfile } = require("../controllers/authcontroller.js");
const { protect } = require("../auth/authmiddleware.js");

router.post("/register", register);
router.post("/login", login);
router.get("/profile", protect, getProfile);

module.exports = router;