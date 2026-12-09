
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./TourPackages.css";

const packages = [
  {
    id: 1,
    slug: "royal-rajasthan-escape",
    title: "Royal Rajasthan Escape",
    location: "Jaipur · Jodhpur · Udaipur",
    duration: "7 Days / 6 Nights",
    category: "Heritage",
    price: 24999,
    oldPrice: 29999,
    description: "Experience royal palaces, historic forts and the colourful culture of Rajasthan.",
    image: "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1000&q=85",
    tag: "BEST SELLER",
  },
  {
    id: 2,
    slug: "himachal-mountain-retreat",
    title: "Himachal Mountain Retreat",
    location: "Shimla · Manali",
    duration: "6 Days / 5 Nights",
    category: "Adventure",
    price: 18999,
    oldPrice: 22999,
    description: "Enjoy mountain views, peaceful valleys and unforgettable Himalayan experiences.",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1000&q=85",
    tag: "POPULAR",
  },
  {
    id: 3,
    slug: "kerala-serenity",
    title: "Kerala Serenity",
    location: "Munnar · Alleppey · Kochi",
    duration: "6 Days / 5 Nights",
    category: "Nature",
    price: 21999,
    oldPrice: 25999,
    description: "Discover green hills, peaceful backwaters and the natural beauty of Kerala.",
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1000&q=85",
    tag: "NATURE ESCAPE",
  },
  {
    id: 4,
    slug: "goa-coastal-holiday",
    title: "Goa Coastal Holiday",
    location: "North Goa · South Goa",
    duration: "4 Days / 3 Nights",
    category: "Beach",
    price: 14999,
    oldPrice: 17999,
    description: "Relax on beautiful beaches and explore Goa's coastal charm.",
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=85",
    tag: "BEACH FAVOURITE",
  },
  {
    id: 5,
    slug: "ladakh-adventure-trail",
    title: "Ladakh Adventure Trail",
    location: "Leh · Nubra Valley · Pangong",
    duration: "8 Days / 7 Nights",
    category: "Adventure",
    price: 32999,
    oldPrice: 37999,
    description: "Explore dramatic landscapes and unforgettable high-altitude experiences.",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=85",
    tag: "ADVENTURE",
  },
  {
    id: 6,
    slug: "andaman-island-discovery",
    title: "Andaman Island Discovery",
    location: "Port Blair · Havelock",
    duration: "5 Days / 4 Nights",
    category: "Beach",
    price: 27999,
    oldPrice: 31999,
    description: "Discover tropical islands, clear waters and beautiful coastal scenery.",
    image: "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=1000&q=85",
    tag: "ISLAND ESCAPE",
  },
];

const categories = ["All", "Heritage", "Adventure", "Nature", "Beach"];

export default function TourPackages() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const filteredPackages = useMemo(() => {
    return packages.filter((item) => {
      const matchesCategory =
        category === "All" || item.category === category;

      const searchableText =
        `${item.title} ${item.location} ${item.category}`.toLowerCase();

      return matchesCategory &&
        searchableText.includes(search.trim().toLowerCase());
    });
  }, [category, search]);

  return (
    <div className="tour-packages-page">
      <section className="packages-hero">
        <div className="packages-hero-shade" />
        <div className="packages-container packages-hero-content">
          <span>THOUGHTFULLY CURATED JOURNEYS</span>
          <h1>Journeys made<br /><em>for your dreams.</em></h1>
          <p>
            Explore handpicked travel experiences across India,
            designed to make every journey memorable.
          </p>
          <a href="#all-packages" className="packages-hero-link">
            Explore Packages ↓
          </a>
        </div>
      </section>

      <section className="packages-listing" id="all-packages">
        <div className="packages-container">
          <div className="packages-heading">
            <div>
              <span className="packages-eyebrow">FIND YOUR PERFECT GETAWAY</span>
              <h2>Explore tour packages.</h2>
              <p>Carefully planned journeys for every kind of traveller.</p>
            </div>
            <span className="packages-total">
              {filteredPackages.length} PACKAGES
            </span>
          </div>

          <div className="packages-toolbar">
            <div className="packages-categories">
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

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search packages..."
              aria-label="Search tour packages"
            />
          </div>

          {filteredPackages.length > 0 ? (
            <div className="packages-grid">
              {filteredPackages.map((item) => (
                <article className="tour-package-card" key={item.id}>
                  <Link
                    to={`/tour-package/${item.slug}`}
                    className="tour-package-image"
                  >
                    <img src={item.image} alt={item.title} />
                    <span className="tour-package-tag">{item.tag}</span>
                  </Link>

                  <div className="tour-package-content">
                    <span className="tour-package-location">{item.location}</span>
                    <h3>
                      <Link to={`/tour-package/${item.slug}`}>{item.title}</Link>
                    </h3>
                    <p>{item.description}</p>

                    <div className="tour-package-meta">
                      <span>◷ {item.duration}</span>
                      <span>{item.category}</span>
                    </div>

                    <div className="tour-package-bottom">
                      <div>
                        <small>Starting from</small>
                        <strong>₹{item.price.toLocaleString("en-IN")}</strong>
                        <del>₹{item.oldPrice.toLocaleString("en-IN")}</del>
                      </div>
                      <Link to={`/tour-package/${item.slug}`}>
                        View Details ↗
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="packages-no-results">
              <h3>No packages found</h3>
              <p>Try a different search or category.</p>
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

      <section className="packages-bottom-cta">
        <div className="packages-container">
          <span>YOUR NEXT CHAPTER STARTS HERE</span>
          <h2>Every great memory begins with a journey.</h2>
          <p>Explore India and find the experience you've been dreaming of.</p>
          <Link to="/explore-india">Explore India →</Link>
        </div>
      </section>
    </div>
  );
}
