import { useEffect, useState } from "react";
import { fetchBookmarks } from "../api";
import StoryCard from "../components/StoryCard";

const Bookmarks = () => {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBookmarks = async () => {
      try {
        const { data } = await fetchBookmarks();
        setStories(data.stories);
      } catch (err) {
        console.error("Failed to load bookmarks", err);
      } finally {
        setLoading(false);
      }
    };

    loadBookmarks();
  }, []);

  if (loading) {
    return (
      <div className="stories-container">
        <p>Loading bookmarks...</p>
      </div>
    );
  }

  return (
    <div className="bookmarks-page">
      <div className="page-heading">⭐ Bookmarked Stories</div>

      {stories.length === 0 ? (
        <div className="empty-state">
          <h3>No bookmarks yet</h3>
          <p>Start bookmarking stories from home page</p>
        </div>
      ) : (
        <div className="story-list">
          {stories.map((story, i) => (
            <StoryCard key={story._id} story={story} rank={i + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Bookmarks;