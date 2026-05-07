const Story = require("../models/Story");
const User = require("../models/User");

const getAllStories = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const total = await Story.countDocuments();
  const stories = await Story.find()
    .sort({ points: -1 })
    .skip(skip)
    .limit(limit);

  // If user is authenticated, attach bookmark status
  let bookmarkedIds = [];
  if (req.user) {
    const user = await User.findById(req.user._id);
    bookmarkedIds = user.bookmarks.map((id) => id.toString());
  }

  const storiesWithBookmark = stories.map((story) => ({
    ...story.toObject(),
    isBookmarked: bookmarkedIds.includes(story._id.toString()),
  }));

  res.json({
    stories: storiesWithBookmark,
    pagination: {
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalStories: total,
      hasNextPage: page < Math.ceil(total / limit),
      hasPrevPage: page > 1,
    },
  });
};

const getStoryById = async (req, res) => {
  const story = await Story.findById(req.params.id);

  if (!story) {
    return res.status(404).json({ message: "Story not found" });
  }

  let isBookmarked = false;
  if (req.user) {
    const user = await User.findById(req.user._id);
    isBookmarked = user.bookmarks.includes(story._id);
  }

  res.json({ ...story.toObject(), isBookmarked });
};

const toggleBookmark = async (req, res) => {
  const story = await Story.findById(req.params.id);
  if (!story) {
    return res.status(404).json({ message: "Story not found" });
  }

  const user = await User.findById(req.user._id);

  // 🔥 FIX: ObjectId compare properly
  const isBookmarked = user.bookmarks.some(
    (id) => id.toString() === story._id.toString()
  );

  if (isBookmarked) {
    user.bookmarks = user.bookmarks.filter(
      (id) => id.toString() !== story._id.toString()
    );
  } else {
    user.bookmarks.push(story._id);
  }

  await user.save();

  res.json({
    message: isBookmarked ? "Bookmark removed" : "Bookmark added",
    isBookmarked: !isBookmarked,
  });
};

const getBookmarkedStories = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("bookmarks");

    res.json({
      stories: user.bookmarks.map((story) => ({
        ...story.toObject(),
        isBookmarked: true,
      })),
    });
  } catch (err) {
    console.error("Bookmark fetch error:", err);
    res.status(500).json({ message: "Failed to fetch bookmarks" });
  }
};

module.exports = { getAllStories, getStoryById, toggleBookmark, getBookmarkedStories };