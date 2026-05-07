import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="logo-box">Y</span>
        HN Scraper
      </Link>
      <div className="navbar-links">
        {user ? (
          <>
            <span className="nav-user">@{user.username}</span>
            <button className="nav-btn" onClick={() => navigate("/bookmarks")}>
              ★ Bookmarks
            </button>
            <button className="nav-btn" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <button className="nav-btn" onClick={() => navigate("/login")}>
              Login
            </button>
            <button className="nav-btn primary" onClick={() => navigate("/register")}>
              Register
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;