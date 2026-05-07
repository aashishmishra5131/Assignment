const express = require("express");
const router = express.Router();
const { triggerScrape } = require("../controllers/scrapercontroller.js");

router.post("/", triggerScrape);

module.exports = router;