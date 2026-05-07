import { useState, useEffect } from "react";
import { fetchStories, triggerScrape } from "../api";
import StoryCard from "../components/StoryCard.js";

const Home = () => {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scraping, setScraping] = useState(false);
  const [toast, setToast] = useState("");
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);

  const loadStories = async (pg = 1) => {
    setLoading(true);
    try {
      const { data } = await fetchStories(pg, 10);
      setStories(data.stories);
      setPagination(data.pagination);
    } catch (err) {
      showToast("Failed to load stories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStories(page);
  }, [page]);

  const handleScrape = async () => {
    setScraping(true);
    try {
      const { data } = await triggerScrape();
      showToast(`✓ ${data.message}`);
      loadStories(1);
      setPage(1);
    } catch {
      showToast("Scrape failed");
    } finally {
      setScraping(false);
    }
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const handleBookmarkToggle = (storyId, isBookmarked) => {
    setStories((prev) =>
      prev.map((s) => (s._id === storyId ? { ...s, isBookmarked } : s))
    );
  };

  return (
    <div className="stories-container">
      <div className="stories-header">
        <span className="stories-title">Top Stories</span>
        <button
          className="scrape-btn"
          onClick={handleScrape}
          disabled={scraping}
        >
          {scraping ? "⟳ Scraping..." : "⟳ Refresh"}
        </button>
      </div>

      {loading ? (
        <div className="loading-skeleton">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="skeleton-card" style={{ animationDelay: `${i * 0.05}s` }} />
          ))}
        </div>
      ) : (
        <>
          <div className="story-list">
            {stories.map((story, i) => (
              <StoryCard
                key={story._id}
                story={story}
                rank={(page - 1) * 10 + i + 1}
                onBookmarkToggle={handleBookmarkToggle}
              />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                className="page-btn"
                onClick={() => setPage((p) => p - 1)}
                disabled={!pagination.hasPrevPage}
              >
                ← Prev
              </button>
              {Array.from({ length: pagination.totalPages }, (_, i) => (
                <button
                  key={i + 1}
                  className={`page-btn ${page === i + 1 ? "active" : ""}`}
                  onClick={() => setPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
              <button
                className="page-btn"
                onClick={() => setPage((p) => p + 1)}
                disabled={!pagination.hasNextPage}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
};

export default Home;