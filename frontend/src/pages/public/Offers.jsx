
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Offers.css";

const offers = [
  {
    id: 1,
    title: "Royal Rajasthan Escape",
    location: "Jaipur • Udaipur • Jodhpur",
    duration: "6 Days / 5 Nights",
    originalPrice: 32999,
    offerPrice: 24999,
    discount: 24,
    category: "Heritage",
    image:
      "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1000&q=85",
    slug: "royal-rajasthan"
  },
  {
    id: 2,
    title: "Magical Kerala Retreat",
    location: "Munnar • Alleppey • Kochi",
    duration: "5 Days / 4 Nights",
    originalPrice: 28999,
    offerPrice: 21999,
    discount: 24,
    category: "Nature",
    image:
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=85",
    slug: "kerala-backwaters"
  },
  {
    id: 3,
    title: "Goa Beach Holiday",
    location: "North Goa • South Goa",
    duration: "4 Days / 3 Nights",
    originalPrice: 19999,
    offerPrice: 14999,
    discount: 25,
    category: "Beach",
    image:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=85",
    slug: "goa-beach"
  },
  {
    id: 4,
    title: "Himalayan Adventure",
    location: "Manali • Solang Valley",
    duration: "5 Days / 4 Nights",
    originalPrice: 25999,
    offerPrice: 18999,
    discount: 27,
    category: "Adventure",
    image:
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1000&q=85",
    slug: "himachal-adventure"
  },
  {
    id: 5,
    title: "Paradise of Andaman",
    location: "Port Blair • Havelock",
    duration: "6 Days / 5 Nights",
    originalPrice: 35999,
    offerPrice: 27999,
    discount: 22,
    category: "Beach",
    image:
      "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=1000&q=85",
    slug: "andaman-islands"
  },
  {
    id: 6,
    title: "Ladakh Mountain Journey",
    location: "Leh • Nubra Valley • Pangong",
    duration: "7 Days / 6 Nights",
    originalPrice: 42999,
    offerPrice: 32999,
    discount: 23,
    category: "Adventure",
    image:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=85",
    slug: "ladakh-adventure"
  }
];

const categories = ["All", "Heritage", "Nature", "Beach", "Adventure"];

export default function Offers() {
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredOffers =
    activeCategory === "All"
      ? offers
      : offers.filter((offer) => offer.category === activeCategory);

  return (
    <div className="offers-page">
      <section className="offers-hero">
        <div className="offers-hero-overlay">
          <div className="offers-hero-content">
            <span className="offers-eyebrow">EXCLUSIVE TRAVEL DEALS</span>
            <h1>Extraordinary Journeys.<br />Exceptional Offers.</h1>
            <p>
              Explore the beauty of India with thoughtfully curated
              travel experiences and special package prices.
            </p>
            <a href="#available-offers" className="offers-hero-btn">
              Explore Offers <span>→</span>
            </a>
          </div>
        </div>
      </section>

      <section className="offers-intro" id="available-offers">
        <div>
          <span className="offers-section-label">TRAVEL MORE, SPEND LESS</span>
          <h2>Discover Our Special Offers</h2>
          <p>
            Make your dream vacation a reality with our selected travel
            packages across incredible India.
          </p>
        </div>
      </section>

      <section className="offers-list-section">
        <div className="offers-filters">
          {categories.map((category) => (
            <button
              key={category}
              className={
                activeCategory === category
                  ? "offer-filter active"
                  : "offer-filter"
              }
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="offers-grid">
          {filteredOffers.map((offer) => (
            <article className="offer-card" key={offer.id}>
              <div className="offer-image-wrap">
                <img src={offer.image} alt={offer.title} />
                <span className="offer-discount">
                  {offer.discount}% OFF
                </span>
                <span className="offer-category">{offer.category}</span>
              </div>

              <div className="offer-card-content">
                <span className="offer-location">⌖ {offer.location}</span>
                <h3>{offer.title}</h3>
                <p className="offer-duration">◷ {offer.duration}</p>

                <div className="offer-price-row">
                  <div>
                    <span className="offer-old-price">
                      ₹{offer.originalPrice.toLocaleString("en-IN")}
                    </span>
                    <strong>
                      ₹{offer.offerPrice.toLocaleString("en-IN")}
                    </strong>
                    <small> / person</small>
                  </div>

                  <Link
                    to={`/tour-package/${offer.slug}`}
                    className="offer-view-link"
                  >
                    View Deal <span>→</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {filteredOffers.length === 0 && (
          <p className="offers-empty">No offers available in this category.</p>
        )}
      </section>

      <section className="offers-cta">
        <div className="offers-cta-content">
          <span>YOUR NEXT ADVENTURE STARTS HERE</span>
          <h2>Ready to Create Unforgettable Memories?</h2>
          <p>
            Let us help you plan a journey that you will remember forever.
          </p>
          <Link to="/travel-enquiry" className="offers-cta-btn">
            Plan Your Dream Trip →
          </Link>
        </div>
      </section>

      <section className="offers-terms">
        <h3>Offer Terms & Conditions</h3>
        <ul>
          <li>Displayed prices are illustrative per-person package prices.</li>
          <li>Final prices may vary depending on travel dates and availability.</li>
          <li>Offers are subject to package availability and confirmation.</li>
          <li>Additional taxes and optional services may apply.</li>
          <li>Final booking terms will be shared before payment.</li>
        </ul>
      </section>
    </div>
  );
}
