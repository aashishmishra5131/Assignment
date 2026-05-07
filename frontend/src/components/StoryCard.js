import { useState } from "react";
import { toggleBookmark } from "../api";
import { useAuth } from "../context/AuthContext.js";
import { useNavigate } from "react-router-dom";

// ✅ Domain extract
const getDomain = (url) => {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return null;
  }
};

// ✅ Time formatter (frontend only fix)
const formatTimeAgo = (dateString) => {
  if (!dateString) return "";

  // 🔥 Fix: split if extra timestamp attached
  const cleanDate = dateString.split(" ")[0];

  const date = new Date(cleanDate);

  if (isNaN(date)) return "recent";

  const now = new Date();
  const diff = Math.floor((now - date) / 1000);

  const minutes = Math.floor(diff / 60);
  const hours = Math.floor(diff / 3600);
  const days = Math.floor(diff / 86400);

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hr ago`;
  return `${days} day ago`;
};

const StoryCard = ({ story, rank, onBookmarkToggle }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [isBookmarked, setIsBookmarked] = useState(
    story.isBookmarked || false
  );
  const [loading, setLoading] = useState(false);

  const handleBookmark = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    setLoading(true);
    try {
      const { data } = await toggleBookmark(story._id);

      setIsBookmarked(data.isBookmarked);

      if (onBookmarkToggle) {
        onBookmarkToggle(story._id, data.isBookmarked);
      }
    } catch (err) {
      console.error("Bookmark error:", err);
    } finally {
      setLoading(false);
    }
  };

  const domain = getDomain(story.url);

  return (
    <div className="story-card">
      <span className="story-rank">{rank}.</span>

      <div className="story-body">
        {/* TITLE */}
        <div className="story-title">
          {story.url ? (
            <a href={story.url} target="_blank" rel="noopener noreferrer">
              {story.title}
            </a>
          ) : (
            story.title
          )}

          {domain && (
            <span className="story-domain">({domain})</span>
          )}
        </div>

        {/* META */}
        <div className="story-meta">
          <span className="story-points">▲ {story.points} pts</span>

          <span className="story-author">
            by {story.author}
          </span>

          {story.postedAt && (
            <span
              className="story-time"
              title={new Date(story.postedAt.split(" ")[0]).toLocaleString()}
            >
              {formatTimeAgo(story.postedAt)}
            </span>
          )}
        </div>
      </div>

      {/* BOOKMARK BUTTON */}
      <button
        className={`bookmark-btn ${isBookmarked ? "active" : ""}`}
        onClick={handleBookmark}
        disabled={loading}
        title={
          isBookmarked ? "Remove bookmark" : "Bookmark this story"
        }
      >
        {isBookmarked ? "★" : "☆"}
      </button>
    </div>
  );
};

export default StoryCard;