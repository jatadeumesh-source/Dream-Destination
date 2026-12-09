
import { Outlet, NavLink } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import WhatsAppButton from "../common/WhatsAppButton";
import "./UserLayout.css";

export default function UserLayout() {
  return (
    <div className="user-layout-wrapper">
      <Navbar />

      <div className="user-dashboard-layout">

        {/* Sidebar */}
        <aside className="user-sidebar">

          <div className="user-sidebar-header">
            <h3>My Account</h3>
            <p>Manage your travel journey</p>
          </div>

          <div className="user-sidebar-section">
            <span className="user-sidebar-label">OVERVIEW</span>

            <NavLink to="/user/dashboard" className="user-nav-link">
              <span>▦</span>
              <span>Dashboard</span>
            </NavLink>

            <NavLink to="/user/profile" className="user-nav-link">
              <span>♙</span>
              <span>My Profile</span>
            </NavLink>

            <NavLink to="/user/trips" className="user-nav-link">
              <span>✈</span>
              <span>My Trips</span>
            </NavLink>

            <NavLink to="/user/bookings" className="user-nav-link">
              <span>▤</span>
              <span>My Bookings</span>
            </NavLink>
          </div>

          <div className="user-sidebar-section">
            <span className="user-sidebar-label">MY TRAVEL</span>

            <NavLink to="/user/wishlist" className="user-nav-link">
              <span>♡</span>
              <span>Wishlist</span>
            </NavLink>

            <NavLink to="/user/saved-itineraries" className="user-nav-link">
              <span>☷</span>
              <span>Saved Itineraries</span>
            </NavLink>

            <NavLink to="/user/enquiries" className="user-nav-link">
              <span>✉</span>
              <span>My Enquiries</span>
            </NavLink>

            <NavLink to="/user/reviews" className="user-nav-link">
              <span>☆</span>
              <span>My Reviews</span>
            </NavLink>
          </div>

          <div className="user-sidebar-section">
            <span className="user-sidebar-label">ACCOUNT</span>

            <NavLink to="/user/notifications" className="user-nav-link">
              <span>♢</span>
              <span>Notifications</span>
            </NavLink>

            <NavLink to="/user/travel-preferences" className="user-nav-link">
              <span>⚙</span>
              <span>Travel Preferences</span>
            </NavLink>

            <NavLink to="/user/settings" className="user-nav-link">
              <span>☼</span>
              <span>Account Settings</span>
            </NavLink>

            <NavLink to="/user/change-password" className="user-nav-link">
              <span>♧</span>
              <span>Change Password</span>
            </NavLink>
          </div>

          <div className="user-sidebar-bottom">
            <NavLink to="/contact-us" className="user-nav-link">
              <span>☏</span>
              <span>Contact Support</span>
            </NavLink>
          </div>

        </aside>

        {/* Main Content */}
        <main className="user-layout-main">
          <Outlet />
        </main>

      </div>

      <Footer />
      <WhatsAppButton />
    </div>
  );
}
