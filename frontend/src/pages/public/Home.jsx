
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Home.css";

const destinations = [
  {
    name: "Goa",
    location: "India",
    tag: "Beach Escape",
    description: "Golden beaches and unforgettable sunsets.",
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=85",
    slug: "/destination/goa",
  },
  {
    name: "Manali",
    location: "Himachal Pradesh",
    tag: "Mountain Retreat",
    description: "Mountains, snow and peaceful valleys.",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=85",
    slug: "/destination/manali",
  },
  {
    name: "Jaipur",
    location: "Rajasthan",
    tag: "Cultural Journey",
    description: "Royal palaces and rich Indian heritage.",
    image: "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=900&q=85",
    slug: "/destination/jaipur",
  },
  {
    name: "Kerala",
    location: "India",
    tag: "Nature & Wellness",
    description: "Beautiful backwaters and lush greenery.",
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=85",
    slug: "/destination/kerala",
  },
];

const packages = [
  {
    name: "Himalayan Escape",
    place: "Manali • 5 Days / 4 Nights",
    price: "₹18,999",
    image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=85",
    tag: "Adventure",
  },
  {
    name: "Royal Rajasthan",
    place: "Jaipur • 4 Days / 3 Nights",
    price: "₹15,499",
    image: "https://images.unsplash.com/photo-1603262110263-fb0112e7cc33?auto=format&fit=crop&w=900&q=85",
    tag: "Heritage",
  },
  {
    name: "Kerala Serenity",
    place: "Kerala • 6 Days / 5 Nights",
    price: "₹22,999",
    image: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=900&q=85",
    tag: "Relaxation",
  },
];

const benefits = [
  {
    icon: "✦",
    title: "Personalized Journeys",
    description: "Travel experiences designed around your interests, budget and travel style.",
  },
  {
    icon: "⌖",
    title: "Explore Incredible India",
    description: "Discover handpicked destinations, hidden gems and unforgettable places.",
  },
  {
    icon: "◈",
    title: "Smart Travel Technology",
    description: "Plan smarter with AI-powered trip planning and helpful travel tools.",
  },
  {
    icon: "♡",
    title: "Travel With Confidence",
    description: "Enjoy a smooth planning experience with support throughout your journey.",
  },
];

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredDestinations = destinations.filter((destination) =>
    `${destination.name} ${destination.location}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  return (
    <div className="home-page">

      {/* FULL SCREEN HERO */}
      <section className="home-hero">
        <div className="home-hero-overlay"></div>

        <div className="home-hero-content">
          <span className="home-eyebrow">
            YOUR JOURNEY, OUR INSPIRATION
          </span>

          <h1>
            Discover India.
            <br />
            <span>Experience Your Dream.</span>
          </h1>

          <p>
            From breathtaking mountains to peaceful beaches,
            discover extraordinary places and create memories
            that last a lifetime.
          </p>

          <div className="home-hero-actions">
            <Link to="/explore-india" className="home-primary-link">
              Explore Destinations <span>→</span>
            </Link>

            <Link to="/ai-trip-planner" className="home-outline-link">
              Plan With AI <span>✦</span>
            </Link>
          </div>

          <div className="home-travel-note">
            <span>✦</span>
            Discover the beauty of incredible India
          </div>
        </div>

        <div className="home-hero-bottom">
          <span>01 — EXPLORE</span>
          <span>02 — DISCOVER</span>
          <span>03 — EXPERIENCE</span>
        </div>

        <div className="home-scroll-indicator">
          <span></span>
          SCROLL TO EXPLORE
        </div>
      </section>

      {/* DESTINATION SEARCH */}
      <section className="home-search-section">
        <div className="home-container">
          <div className="home-search-box">
            <div className="home-search-heading">
              <span>START YOUR JOURNEY</span>
              <h2>Where do you want to go?</h2>
            </div>

            <div className="home-search-input-wrap">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search Goa, Manali, Jaipur..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
              <a href="#featured-destinations" className="home-search-link">
                Explore →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* DESTINATIONS */}
      <section className="home-section" id="featured-destinations">
        <div className="home-container">
          <div className="home-section-heading">
            <div>
              <span className="home-eyebrow-dark">EXPLORE INDIA</span>
              <h2>Places that take your breath away.</h2>
              <p>
                Discover beautiful destinations and find your next
                unforgettable experience.
              </p>
            </div>

            <Link to="/destinations" className="home-text-link">
              View All Destinations →
            </Link>
          </div>

          <div className="home-destination-grid">
            {filteredDestinations.map((destination) => (
              <Link
                to={destination.slug}
                className="home-destination-card"
                key={destination.name}
              >
                <img src={destination.image} alt={destination.name} />

                <div className="home-card-overlay">
                  <span className="home-card-tag">{destination.tag}</span>

                  <div>
                    <span className="home-card-location">
                      {destination.location}
                    </span>
                    <h3>{destination.name}</h3>
                    <p>{destination.description}</p>
                  </div>

                  <span className="home-card-arrow">↗</span>
                </div>
              </Link>
            ))}
          </div>

          {filteredDestinations.length === 0 && (
            <div className="home-no-results">
              No destinations found. Try another destination.
            </div>
          )}
        </div>
      </section>

      {/* AI TRIP PLANNER */}
      <section className="home-ai-section">
        <div className="home-container home-ai-content">
          <div className="home-ai-text">
            <span className="home-eyebrow">TRAVEL PLANNING, REIMAGINED</span>

            <h2>
              Your dream trip.
              <br />
              <span>Planned intelligently.</span>
            </h2>

            <p>
              Tell our AI where you want to go, your budget and
              interests. Get a personalized travel itinerary
              designed around your dream experience.
            </p>

            <Link to="/ai-trip-planner" className="home-ai-link">
              Discover AI Trip Planner →
            </Link>
          </div>

          <div className="home-ai-visual">
            <div className="home-ai-orbit orbit-one"></div>
            <div className="home-ai-orbit orbit-two"></div>

            <div className="home-ai-center">
              <span>✦</span>
              <strong>AI</strong>
              <small>TRAVEL INTELLIGENCE</small>
            </div>

            <div className="home-ai-floating ai-float-one">✈ Smart Routes</div>
            <div className="home-ai-floating ai-float-two">⌖ Your Destinations</div>
            <div className="home-ai-floating ai-float-three">✧ Your Budget</div>
          </div>
        </div>
      </section>

      {/* TOUR PACKAGES */}
      <section className="home-section home-packages-section">
        <div className="home-container">
          <div className="home-section-heading">
            <div>
              <span className="home-eyebrow-dark">CURATED EXPERIENCES</span>
              <h2>Journeys worth remembering.</h2>
              <p>
                Explore thoughtfully planned travel experiences
                across incredible India.
              </p>
            </div>

            <Link to="/tour-packages" className="home-text-link">
              View All Packages →
            </Link>
          </div>

          <div className="home-package-grid">
            {packages.map((item) => (
              <article className="home-package-card" key={item.name}>
                <div className="home-package-image">
                  <img src={item.image} alt={item.name} />
                  <span>{item.tag}</span>
                </div>

                <div className="home-package-info">
                  <h3>{item.name}</h3>
                  <p className="home-package-place">⌖ {item.place}</p>

                  <div className="home-package-bottom">
                    <div>
                      <small>Starting from</small>
                      <strong>{item.price}</strong>
                      <small> / person</small>
                    </div>

                    <Link to="/tour-packages" aria-label={`Explore ${item.name}`}>
                      →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="home-benefits-section">
        <div className="home-container">
          <div className="home-benefits-heading">
            <span className="home-eyebrow-dark">THE DREAM DIFFERENCE</span>
            <h2>Travel better. Experience more.</h2>
            <p>
              Every great journey begins with thoughtful planning
              and a little inspiration.
            </p>
          </div>

          <div className="home-benefits-grid">
            {benefits.map((benefit) => (
              <div className="home-benefit-card" key={benefit.title}>
                <div className="home-benefit-icon">{benefit.icon}</div>
                <h3>{benefit.title}</h3>
                <p>{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="home-cta-section">
        <div className="home-container home-cta-content">
          <span className="home-eyebrow">YOUR NEXT CHAPTER STARTS HERE</span>
          <h2>Some journeys become memories. Make yours unforgettable.</h2>
          <p>
            Your dream destination is waiting. Let's make your
            next journey extraordinary.
          </p>

          <Link to="/travel-enquiry" className="home-cta-link">
            Plan Your Dream Trip →
          </Link>
        </div>
      </section>

    </div>
  );
}
