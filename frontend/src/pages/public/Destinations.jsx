
import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import "./Destinations.css";

const destinationData = [
  {
    name: "Goa",
    state: "Goa",
    category: "Beaches",
    description: "Sun-kissed beaches, vibrant culture and coastal escapes.",
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=85",
    slug: "goa",
    season: "November – February",
  },
  {
    name: "Manali",
    state: "Himachal Pradesh",
    category: "Mountains",
    description: "Snowy peaks, mountain adventures and peaceful valleys.",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=85",
    slug: "manali",
    season: "March – June",
  },
  {
    name: "Jaipur",
    state: "Rajasthan",
    category: "Heritage",
    description: "Royal architecture, colourful markets and timeless history.",
    image: "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=900&q=85",
    slug: "jaipur",
    season: "October – March",
  },
  {
    name: "Kerala",
    state: "Kerala",
    category: "Nature",
    description: "Backwaters, green landscapes and relaxing experiences.",
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=85",
    slug: "kerala",
    season: "September – March",
  },
  {
    name: "Udaipur",
    state: "Rajasthan",
    category: "Heritage",
    description: "Romantic lakes, grand palaces and royal experiences.",
    image: "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=900&q=85",
    slug: "udaipur",
    season: "October – March",
  },
  {
    name: "Leh Ladakh",
    state: "Ladakh",
    category: "Mountains",
    description: "Dramatic landscapes, high-altitude roads and adventure.",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=85",
    slug: "leh-ladakh",
    season: "May – September",
  },
  {
    name: "Andaman",
    state: "Andaman and Nicobar Islands",
    category: "Beaches",
    description: "Crystal-clear waters, islands and marine adventures.",
    image: "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=900&q=85",
    slug: "andaman",
    season: "October – May",
  },
  {
    name: "Rishikesh",
    state: "Uttarakhand",
    category: "Nature",
    description: "River views, forest escapes and outdoor experiences.",
    image: "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=900&q=85",
    slug: "rishikesh",
    season: "September – April",
  },
];

const categories = ["All", "Mountains", "Beaches", "Heritage", "Nature"];

export default function Destinations() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get("category");
  const normalizedCategory = initialCategory
    ? initialCategory.charAt(0).toUpperCase() + initialCategory.slice(1).toLowerCase()
    : "All";

  const [category, setCategory] = useState(
    categories.includes(normalizedCategory) ? normalizedCategory : "All"
  );
  const [search, setSearch] = useState("");

  const filteredDestinations = useMemo(() => {
    return destinationData.filter((destination) => {
      const matchesCategory =
        category === "All" || destination.category === category;

      const searchText =
        `${destination.name} ${destination.state} ${destination.category}`.toLowerCase();

      return matchesCategory && searchText.includes(search.toLowerCase().trim());
    });
  }, [category, search]);

  return (
    <div className="destinations-page">
      <section className="destinations-hero">
        <div className="destinations-hero-overlay" />
        <div className="destinations-container destinations-hero-content">
          <span className="destinations-eyebrow">CURATED PLACES · INCREDIBLE INDIA</span>
          <h1>Find the place<br /><em>you belong to.</em></h1>
          <p>
            Explore remarkable destinations, discover new experiences
            and find inspiration for your next journey.
          </p>
        </div>
      </section>

      <section className="destinations-main">
        <div className="destinations-container">
          <div className="destinations-heading">
            <div>
              <span className="destinations-label">EXPLORE OUR COLLECTION</span>
              <h2>Discover destinations.</h2>
              <p>Find a destination that matches your travel mood.</p>
            </div>
            <span className="destinations-count">
              {filteredDestinations.length} DESTINATIONS
            </span>
          </div>

          <div className="destinations-filters">
            <div className="destinations-category-list">
              {categories.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={category === item ? "active" : ""}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <label className="destinations-search">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search destination or state..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
          </div>

          {filteredDestinations.length > 0 ? (
            <div className="destinations-grid">
              {filteredDestinations.map((destination) => (
                <article className="destination-card" key={destination.slug}>
                  <Link
                    to={`/destination/${destination.slug}`}
                    className="destination-card-image"
                  >
                    <img src={destination.image} alt={destination.name} />
                    <span>{destination.category}</span>
                  </Link>

                  <div className="destination-card-info">
                    <span className="destination-state">{destination.state}</span>
                    <h3>{destination.name}</h3>
                    <p>{destination.description}</p>
                    <div className="destination-card-bottom">
                      <small>Best time: {destination.season}</small>
                      <Link to={`/destination/${destination.slug}`} aria-label={`Explore ${destination.name}`}>
                        Explore ↗
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="destinations-empty">
              <span>⌕</span>
              <h3>No destinations found</h3>
              <p>Try another search term or select a different category.</p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                }}
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
