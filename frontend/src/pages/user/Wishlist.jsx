
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./Wishlist.css";

const initialWishlist = [
  {
    id: 1,
    name: "Goa Beach Escape",
    location: "Goa, India",
    category: "Beach",
    price: 12999,
    duration: "4 Days / 3 Nights",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=900",
    type: "Destination",
    slug: "goa",
  },
  {
    id: 2,
    name: "Manali Mountain Retreat",
    location: "Himachal Pradesh, India",
    category: "Mountain",
    price: 18999,
    duration: "5 Days / 4 Nights",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900",
    type: "Tour Package",
    slug: "manali",
  },
  {
    id: 3,
    name: "Royal Rajasthan Journey",
    location: "Jaipur, Rajasthan",
    category: "Heritage",
    price: 15999,
    duration: "4 Days / 3 Nights",
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=900",
    type: "Tour Package",
    slug: "rajasthan",
  },
  {
    id: 4,
    name: "Kerala Backwater Bliss",
    location: "Alleppey, Kerala",
    category: "Nature",
    price: 21999,
    duration: "6 Days / 5 Nights",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=900",
    type: "Destination",
    slug: "kerala",
  },
  {
    id: 5,
    name: "Ladakh Adventure",
    location: "Leh, Ladakh",
    category: "Adventure",
    price: 24999,
    duration: "6 Days / 5 Nights",
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1566838311286-7a0f8d0c7d4e?w=900",
    type: "Tour Package",
    slug: "ladakh",
  },
  {
    id: 6,
    name: "Andaman Island Holiday",
    location: "Port Blair, Andaman",
    category: "Beach",
    price: 27999,
    duration: "5 Days / 4 Nights",
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=900",
    type: "Destination",
    slug: "andaman",
  },
];

export default function Wishlist() {
  const [items, setItems] = useState(initialWishlist);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [type, setType] = useState("All");
  const [sort, setSort] = useState("recent");
  const [showSaved, setShowSaved] = useState(false);

  const removeItem = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const filteredItems = useMemo(() => {
    let result = items.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.location.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || item.category === category;

      const matchesType = type === "All" || item.type === type;

      return matchesSearch && matchesCategory && matchesType;
    });

    if (sort === "low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sort === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [items, search, category, type, sort]);

  const formatPrice = (price) =>
    `₹${price.toLocaleString("en-IN")}`;

  return (
    <div className="wishlist-page">

      <div className="wishlist-heading">
        <div>
          <span className="wishlist-eyebrow">YOUR TRAVEL COLLECTION</span>
          <h1>My Wishlist <span>♡</span></h1>
          <p>All your favourite destinations and dream holidays in one place.</p>
        </div>

        <Link to="/destinations" className="wishlist-explore-btn">
          + Explore Destinations
        </Link>
      </div>

      <section className="wishlist-hero">
        <div>
          <span className="wishlist-hero-label">YOUR DREAM TRAVEL LIST</span>
          <h2>Every great journey starts with a dream.</h2>
          <p>Save the places you love and plan your next unforgettable escape.</p>
        </div>

        <div className="wishlist-hero-count">
          <strong>{items.length.toString().padStart(2, "0")}</strong>
          <span>Saved Places</span>
          <span className="wishlist-heart">♡</span>
        </div>
      </section>

      <div className="wishlist-stats">
        <div className="wishlist-stat">
          <span className="wishlist-stat-icon">♡</span>
          <div>
            <strong>{items.length}</strong>
            <span>Total Saved</span>
          </div>
        </div>

        <div className="wishlist-stat">
          <span className="wishlist-stat-icon">⌖</span>
          <div>
            <strong>{items.filter((i) => i.type === "Destination").length}</strong>
            <span>Destinations</span>
          </div>
        </div>

        <div className="wishlist-stat">
          <span className="wishlist-stat-icon">✈</span>
          <div>
            <strong>{items.filter((i) => i.type === "Tour Package").length}</strong>
            <span>Tour Packages</span>
          </div>
        </div>

        <div className="wishlist-stat">
          <span className="wishlist-stat-icon">★</span>
          <div>
            <strong>
              {items.length
                ? (items.reduce((sum, i) => sum + i.rating, 0) / items.length).toFixed(1)
                : "0.0"}
            </strong>
            <span>Average Rating</span>
          </div>
        </div>
      </div>

      <section className="wishlist-toolbar">
        <div className="wishlist-toolbar-title">
          <h2>Saved Favourites</h2>
          <span>{filteredItems.length} items</span>
        </div>

        <div className="wishlist-filters">
          <div className="wishlist-search">
            <span>⌕</span>
            <input
              type="search"
              placeholder="Search destinations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="All">All Categories</option>
            <option value="Beach">Beach</option>
            <option value="Mountain">Mountain</option>
            <option value="Heritage">Heritage</option>
            <option value="Nature">Nature</option>
            <option value="Adventure">Adventure</option>
          </select>

          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="All">All Types</option>
            <option value="Destination">Destinations</option>
            <option value="Tour Package">Tour Packages</option>
          </select>

          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="recent">Recently Saved</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </section>

      {filteredItems.length > 0 ? (
        <div className="wishlist-grid">
          {filteredItems.map((item) => (
            <article className="wishlist-card" key={item.id}>
              <div className="wishlist-card-image">
                <img src={item.image} alt={item.name} loading="lazy" />

                <span className="wishlist-type-badge">{item.type}</span>

                <button
                  className="wishlist-remove-btn"
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label={`Remove ${item.name} from wishlist`}
                  title="Remove from wishlist"
                >
                  ♥
                </button>

                <span className="wishlist-rating">★ {item.rating}</span>
              </div>

              <div className="wishlist-card-content">
                <span className="wishlist-card-category">{item.category}</span>
                <h3>{item.name}</h3>
                <p className="wishlist-location">⌖ {item.location}</p>

                <div className="wishlist-card-duration">
                  <span>◷ {item.duration}</span>
                </div>

                <div className="wishlist-card-footer">
                  <div>
                    <small>Starting from</small>
                    <strong>{formatPrice(item.price)}</strong>
                    <small>/ person</small>
                  </div>

                  <Link
                    to={
                      item.type === "Destination"
                        ? `/destinations/${item.slug}`
                        : `/tour-packages/${item.slug}`
                    }
                    className="wishlist-view-btn"
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="wishlist-empty">
          <div className="wishlist-empty-icon">♡</div>
          <h2>{items.length === 0 ? "Your Wishlist is Empty" : "No Matching Favourites"}</h2>
          <p>
            {items.length === 0
              ? "Start exploring India and save the places you dream of visiting."
              : "Try changing your search or filters to find your saved places."}
          </p>

          {items.length === 0 ? (
            <Link to="/destinations" className="wishlist-explore-btn">
              Explore Destinations
            </Link>
          ) : (
            <button
              type="button"
              className="wishlist-reset-btn"
              onClick={() => {
                setSearch("");
                setCategory("All");
                setType("All");
              }}
            >
              Clear Filters
            </button>
          )}
        </div>
      )}

      <section className="wishlist-bottom-banner">
        <div>
          <span>READY FOR YOUR NEXT ADVENTURE?</span>
          <h2>Turn your saved dreams into real journeys.</h2>
          <p>Explore our curated tour packages and start planning today.</p>
        </div>

        <Link to="/ai-trip-planner" className="wishlist-plan-btn">
          ✦ Plan My Trip
        </Link>
      </section>

    </div>
  );
}
