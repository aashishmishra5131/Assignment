const axios = require("axios");
const cheerio = require("cheerio");
const Story = require("../models/Story");


const runScraper = async () => {
  try {
    const { data } = await axios.get("https://news.ycombinator.com", {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; HNScraper/1.0; +https://github.com/example)",
      },
      timeout: 10000,
    });

    const $ = cheerio.load(data);
    const stories = [];

    $(".athing").slice(0, 10).each((i, el) => {
      const id = $(el).attr("id");
      const titleEl = $(el).find(".titleline > a").first();
      const title = titleEl.text().trim();
      const url = titleEl.attr("href") || "";

      const subtext = $(`#${id}`).next(".spacer").prev().find(".subtext");
      const points = parseInt(
        $(`tr#${id}`).next().find(".score").text().replace(" points", "").trim() || "0"
      );
      const author = $(`tr#${id}`).next().find(".hnuser").text().trim() || "unknown";
      const postedAt = $(`tr#${id}`).next().find(".age").attr("title") || 
                       $(`tr#${id}`).next().find(".age a").text().trim() || "";

      if (title) {
        stories.push({ title, url, points, author, postedAt, hnId: id, rank: i + 1 });
      }
    });

    // Upsert stories by hnId
    const ops = stories.map((story) => ({
      updateOne: {
        filter: { hnId: story.hnId },
        update: { $set: story },
        upsert: true,
      },
    }));

    if (ops.length > 0) {
      await Story.bulkWrite(ops);
    }

    console.log(`Scraped and saved ${stories.length} stories`);
    return stories;
  } catch (error) {
    console.error("Scraper error:", error.message);
    throw new Error(`Scraping failed: ${error.message}`);
  }
};

const triggerScrape = async (req, res) => {
  try {
    const stories = await runScraper();
    res.json({
      success: true,
      message: `Successfully scraped ${stories.length} stories`,
      count: stories.length,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { runScraper, triggerScrape };