
import { Link } from "react-router-dom";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-container">

        {/* Brand information */}
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <span className="footer-logo-icon">✦</span>
            <span>Dream Destination</span>
          </Link>

          <p className="footer-tagline">
            Discover India. Experience Your Dream.
          </p>

          <p className="footer-description">
            Discover India's beautiful destinations, explore memorable
            journeys and plan your next dream vacation with us.
          </p>
        </div>

        {/* Explore links */}
        <div className="footer-column">
          <h3>Explore</h3>
          <Link to="/explore-india">Explore India</Link>
          <Link to="/destinations">Destinations</Link>
          <Link to="/tour-packages">Tour Packages</Link>
          <Link to="/offers">Special Offers</Link>
          <Link to="/gallery">Travel Gallery</Link>
        </div>

        {/* Useful links */}
        <div className="footer-column">
          <h3>Plan Your Trip</h3>
          <Link to="/ai-trip-planner">AI Trip Planner</Link>
          <Link to="/travel-tools">Travel Tools</Link>
          <Link to="/travel-enquiry">Travel Enquiry</Link>
          <Link to="/faq">FAQs</Link>
          <Link to="/contact-us">Contact Us</Link>
        </div>

        {/* Company links */}
        <div className="footer-column">
          <h3>Company</h3>
          <Link to="/about-us">About Us</Link>
          <Link to="/why-choose-us">Why Choose Us</Link>
          <Link to="/how-it-works">How It Works</Link>
          <Link to="/testimonials">Testimonials</Link>
          <Link to="/travel-blog">Travel Blog</Link>
        </div>

        {/* Contact information */}
        <div className="footer-column footer-contact">
          <h3>Get in Touch</h3>
          <p>Have a dream trip in mind?</p>
          <Link to="/contact-us">Contact Our Team</Link>
          <Link to="/travel-enquiry" className="footer-enquiry-btn">
            Plan Your Dream Trip ↗
          </Link>
        </div>

      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} Dream Destination.
          All rights reserved.
        </p>

        <div className="footer-legal-links">
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms-and-conditions">Terms & Conditions</Link>
          <Link to="/cancellation-policy">Cancellation Policy</Link>
        </div>
      </div>
    </footer>
  );
}
