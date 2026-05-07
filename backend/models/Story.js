const mongoose = require("mongoose");

const storySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    url: {
      type: String,
      trim: true,
      default: "",
    },
    points: {
      type: Number,
      default: 0,
    },
    author: {
      type: String,
      trim: true,
      default: "unknown",
    },
    postedAt: {
      type: String,
      default: "",
    },
    hnId: {
      type: String,
      unique: true,
      sparse: true,
    },
    rank: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Story", storySchema);