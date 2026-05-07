const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const { runScraper } = require("./controllers/scraperController");

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/stories", require("./routes/storyRoutes"));
app.use("/api/scrape", require("./routes/scrapeRoutes"));

// Health check
app.get("/", (req, res) => {
  res.json({ message: "HN Scraper API is running" });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  // Auto-run scraper on server start
  console.log("Running initial scrape...");
  await runScraper();
  console.log("Initial scrape complete");
});