import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import "./Navbar.css";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const navClass = ({ isActive }) =>
    isActive ? "nav-link active" : "nav-link";

  return (
    <header className="site-navbar">
      <div className="navbar-container">

        {/* Brand */}
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <span className="brand-icon">✦</span>
          <span className="brand-text">
            <strong>Dream Destination</strong>
            <small>Discover India. Experience Your Dream.</small>
          </span>
        </Link>

        {/* Mobile menu button */}
        <button
          className={`mobile-menu-btn ${menuOpen ? "open" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {/* Navigation */}
        <nav className={`navbar-menu ${menuOpen ? "show" : ""}`}>
          <NavLink to="/" end className={navClass} onClick={closeMenu}>
            Home
          </NavLink>

          <NavLink to="/explore-india" className={navClass} onClick={closeMenu}>
            Explore India
          </NavLink>

          <NavLink to="/destinations" className={navClass} onClick={closeMenu}>
            Destinations
          </NavLink>

          <NavLink to="/tour-packages" className={navClass} onClick={closeMenu}>
            Tour Packages
          </NavLink>

          <NavLink to="/ai-trip-planner" className={navClass} onClick={closeMenu}>
            AI Trip Planner
          </NavLink>

          <NavLink to="/travel-tools" className={navClass} onClick={closeMenu}>
            Travel Tools
          </NavLink>

          <div className="navbar-mobile-actions">
            <Link to="/search" className="navbar-action-link" onClick={closeMenu}>
              Search
            </Link>

            <Link to="/wishlist" className="navbar-action-link" onClick={closeMenu}>
              ♡ Wishlist
            </Link>

            <Link to="/login" className="navbar-action-link" onClick={closeMenu}>
              Sign In
            </Link>
          </div>
        </nav>

        {/* Desktop actions */}
        <div className="navbar-actions">
          <Link to="/search" className="navbar-icon-link" aria-label="Search">
            <span>⌕</span>
          </Link>

          <Link to="/wishlist" className="navbar-icon-link" aria-label="Wishlist">
            <span>♡</span>
          </Link>

          <Link to="/login" className="navbar-signin">
            Sign In
          </Link>

          <Link to="/travel-enquiry" className="navbar-plan-btn">
            Plan Your Trip <span>↗</span>
          </Link>
        </div>

      </div>
    </header>
  );
}