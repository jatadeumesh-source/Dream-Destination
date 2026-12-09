
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./SavedItineraries.css";

const initialItineraries = [
  {
    id: 1,
    title: "Goa Beach Escape",
    destination: "Goa",
    image:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=900",
    duration: 5,
    budget: 25000,
    travelers: 2,
    category: "Beach",
    createdAt: "2026-11-28",
    description:
      "Explore beautiful beaches, enjoy water sports and experience Goa's vibrant nightlife.",
    highlights: ["Baga Beach", "Fort Aguada", "Dudhsagar Falls"],
    status: "Ready",
  },
  {
    id: 2,
    title: "Manali Mountain Adventure",
    destination: "Manali",
    image:
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900",
    duration: 6,
    budget: 35000,
    travelers: 2,
    category: "Adventure",
    createdAt: "2026-11-25",
    description:
      "Discover snow-covered mountains, scenic valleys and exciting adventure activities.",
    highlights: ["Solang Valley", "Rohtang Pass", "Hadimba Temple"],
    status: "Ready",
  },
  {
    id: 3,
    title: "Kerala Nature Journey",
    destination: "Kerala",
    image:
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=900",
    duration: 7,
    budget: 42000,
    travelers: 3,
    category: "Nature",
    createdAt: "2026-11-20",
    description:
      "Experience peaceful backwaters, green tea gardens and beautiful hill stations.",
    highlights: ["Munnar", "Alleppey", "Thekkady"],
    status: "Draft",
  },
  {
    id: 4,
    title: "Royal Rajasthan Tour",
    destination: "Rajasthan",
    image:
      "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=900",
    duration: 8,
    budget: 48000,
    travelers: 2,
    category: "Culture",
    createdAt: "2026-11-15",
    description:
      "Explore royal palaces, historic forts, colourful markets and desert landscapes.",
    highlights: ["Jaipur", "Udaipur", "Jaisalmer"],
    status: "Ready",
  },
  {
    id: 5,
    title: "Ladakh Road Trip",
    destination: "Ladakh",
    image:
      "https://images.unsplash.com/photo-1566837497312-7be7830ae9b1?w=900",
    duration: 9,
    budget: 55000,
    travelers: 2,
    category: "Adventure",
    createdAt: "2026-11-10",
    description:
      "A memorable Himalayan road trip with breathtaking mountain and lake views.",
    highlights: ["Pangong Lake", "Nubra Valley", "Khardung La"],
    status: "Draft",
  },
  {
    id: 6,
    title: "Andaman Island Holiday",
    destination: "Andaman",
    image:
      "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=900",
    duration: 6,
    budget: 39000,
    travelers: 2,
    category: "Beach",
    createdAt: "2026-11-05",
    description:
      "Enjoy crystal-clear waters, island hopping and relaxing tropical beaches.",
    highlights: ["Havelock Island", "Radhanagar Beach", "Neil Island"],
    status: "Ready",
  },
];

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export default function SavedItineraries() {
  const [itineraries, setItineraries] = useState(initialItineraries);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedItinerary, setSelectedItinerary] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [notice, setNotice] = useState("");

  const filteredItineraries = useMemo(() => {
    let result = itineraries.filter((item) => {
      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.destination.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All" || item.category === category;

      return matchesSearch && matchesCategory;
    });

    result = [...result].sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }

      if (sortBy === "oldest") {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }

      if (sortBy === "budget-low") {
        return a.budget - b.budget;
      }

      if (sortBy === "budget-high") {
        return b.budget - a.budget;
      }

      return 0;
    });

    return result;
  }, [itineraries, search, category, sortBy]);

  const totalBudget = itineraries.reduce(
    (total, item) => total + item.budget,
    0
  );

  const handleDelete = () => {
    setItineraries((previous) =>
      previous.filter((item) => item.id !== deleteId)
    );
    setDeleteId(null);
    setSelectedItinerary(null);
    setNotice("Itinerary removed successfully.");
    window.setTimeout(() => setNotice(""), 3000);
  };

  const handleEdit = (item) => {
    setNotice(
      `Editing "${item.title}" will be available when the itinerary editor is connected.`
    );
    window.setTimeout(() => setNotice(""), 3500);
  };

  return (
    <div className="saved-itineraries-page">
      <div className="saved-itineraries-header">
        <div>
          <span className="saved-eyebrow">YOUR TRAVEL COLLECTION</span>
          <h1>Saved Itineraries</h1>
          <p>
            Your dream journeys, all saved in one place. Continue planning
            your next adventure.
          </p>
        </div>

        <Link to="/ai-trip-planner" className="saved-create-btn">
          <span>＋</span> Create New Plan
        </Link>
      </div>

      <section className="saved-welcome-banner">
        <div className="saved-welcome-content">
          <span>✦ YOUR NEXT ADVENTURE STARTS HERE</span>
          <h2>Dream it. Save it. Explore it.</h2>
          <p>
            Keep your favourite travel plans organised and turn your
            travel dreams into unforgettable memories.
          </p>
          <Link to="/destinations" className="saved-banner-link">
            Explore Destinations →
          </Link>
        </div>
        <div className="saved-welcome-icon">✈</div>
      </section>

      <section className="saved-stats-grid">
        <div className="saved-stat-card">
          <div className="saved-stat-icon purple">✈</div>
          <div>
            <span>Total Itineraries</span>
            <h3>{itineraries.length.toString().padStart(2, "0")}</h3>
          </div>
        </div>

        <div className="saved-stat-card">
          <div className="saved-stat-icon green">✓</div>
          <div>
            <span>Ready to Travel</span>
            <h3>
              {itineraries.filter((item) => item.status === "Ready").length
                .toString()
                .padStart(2, "0")}
            </h3>
          </div>
        </div>

        <div className="saved-stat-card">
          <div className="saved-stat-icon orange">◷</div>
          <div>
            <span>Draft Plans</span>
            <h3>
              {itineraries.filter((item) => item.status === "Draft").length
                .toString()
                .padStart(2, "0")}
            </h3>
          </div>
        </div>

        <div className="saved-stat-card">
          <div className="saved-stat-icon blue">₹</div>
          <div>
            <span>Combined Estimated Budget</span>
            <h3>{formatCurrency(totalBudget)}</h3>
          </div>
        </div>
      </section>

      <section className="saved-toolbar">
        <div className="saved-search-box">
          <span>⌕</span>
          <input
            type="text"
            placeholder="Search by itinerary or destination..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          {search && (
            <button onClick={() => setSearch("")} aria-label="Clear search">
              ×
            </button>
          )}
        </div>

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="Filter by category"
        >
          <option value="All">All Categories</option>
          <option value="Beach">Beach</option>
          <option value="Adventure">Adventure</option>
          <option value="Nature">Nature</option>
          <option value="Culture">Culture</option>
        </select>

        <select
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value)}
          aria-label="Sort itineraries"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="budget-low">Budget: Low to High</option>
          <option value="budget-high">Budget: High to Low</option>
        </select>
      </section>

      <div className="saved-results-heading">
        <div>
          <h2>Your Travel Plans</h2>
          <p>
            Showing {filteredItineraries.length} of {itineraries.length} plans
          </p>
        </div>
      </div>

      {notice && (
        <div className="saved-notice" role="status">
          ✓ {notice}
        </div>
      )}

      {filteredItineraries.length > 0 ? (
        <div className="saved-itinerary-grid">
          {filteredItineraries.map((item) => (
            <article className="saved-itinerary-card" key={item.id}>
              <div className="saved-card-image">
                <img src={item.image} alt={item.destination} />
                <span className={`saved-status ${item.status.toLowerCase()}`}>
                  {item.status}
                </span>
                <span className="saved-category">{item.category}</span>
              </div>

              <div className="saved-card-content">
                <div className="saved-card-location">
                  <span>📍</span> {item.destination}, India
                </div>

                <h3>{item.title}</h3>
                <p className="saved-card-description">{item.description}</p>

                <div className="saved-card-meta">
                  <span>◷ {item.duration} Days</span>
                  <span>♙ {item.travelers} Travellers</span>
                </div>

                <div className="saved-card-budget">
                  <div>
                    <span>Estimated Budget</span>
                    <strong>{formatCurrency(item.budget)}</strong>
                  </div>
                  <small>Per itinerary</small>
                </div>

                <div className="saved-card-date">
                  Saved on{" "}
                  {new Date(item.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </div>

                <div className="saved-card-actions">
                  <button
                    className="saved-view-btn"
                    onClick={() => setSelectedItinerary(item)}
                  >
                    View Details
                  </button>
                  <button
                    className="saved-edit-btn"
                    onClick={() => handleEdit(item)}
                    aria-label={`Edit ${item.title}`}
                    title="Edit itinerary"
                  >
                    ✎
                  </button>
                  <button
                    className="saved-delete-btn"
                    onClick={() => setDeleteId(item.id)}
                    aria-label={`Delete ${item.title}`}
                    title="Delete itinerary"
                  >
                    ♡
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="saved-empty-state">
          <div className="saved-empty-icon">✈</div>
          <h3>No itineraries found</h3>
          <p>
            {search || category !== "All"
              ? "Try changing your search or category filter."
              : "You have not saved any travel plans yet. Start exploring and create your first itinerary."}
          </p>
          <button
            onClick={() => {
              setSearch("");
              setCategory("All");
            }}
          >
            Clear Filters
          </button>
          <Link to="/destinations">Explore Destinations →</Link>
        </div>
      )}

      <section className="saved-bottom-banner">
        <div>
          <span>NEED SOME INSPIRATION?</span>
          <h2>Let AI plan your perfect getaway.</h2>
          <p>
            Build a personalised travel itinerary based on your budget,
            interests and travel dates.
          </p>
        </div>
        <Link to="/ai-trip-planner">Plan with AI →</Link>
      </section>

      {selectedItinerary && (
        <div
          className="saved-modal-overlay"
          onClick={() => setSelectedItinerary(null)}
        >
          <div
            className="saved-details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="saved-modal-close"
              onClick={() => setSelectedItinerary(null)}
              aria-label="Close details"
            >
              ×
            </button>

            <img
              className="saved-modal-image"
              src={selectedItinerary.image}
              alt={selectedItinerary.destination}
            />

            <div className="saved-modal-content">
              <span className="saved-eyebrow">SAVED TRAVEL PLAN</span>
              <h2>{selectedItinerary.title}</h2>
              <p>{selectedItinerary.description}</p>

              <div className="saved-modal-info-grid">
                <div>
                  <span>Destination</span>
                  <strong>{selectedItinerary.destination}</strong>
                </div>
                <div>
                  <span>Duration</span>
                  <strong>{selectedItinerary.duration} Days</strong>
                </div>
                <div>
                  <span>Travellers</span>
                  <strong>{selectedItinerary.travelers} People</strong>
                </div>
                <div>
                  <span>Estimated Budget</span>
                  <strong>{formatCurrency(selectedItinerary.budget)}</strong>
                </div>
              </div>

              <h3>Trip Highlights</h3>
              <div className="saved-highlight-list">
                {selectedItinerary.highlights.map((highlight) => (
                  <span key={highlight}>✓ {highlight}</span>
                ))}
              </div>

              <div className="saved-modal-actions">
                <button
                  onClick={() => handleEdit(selectedItinerary)}
                  className="saved-view-btn"
                >
                  Edit Plan
                </button>
                <Link to="/ai-trip-planner" className="saved-modal-plan-link">
                  Continue Planning →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteId !== null && (
        <div
          className="saved-modal-overlay"
          onClick={() => setDeleteId(null)}
        >
          <div
            className="saved-delete-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="saved-delete-icon">!</div>
            <h3>Delete this itinerary?</h3>
            <p>
              Are you sure you want to remove this saved travel plan?
              This action cannot be undone.
            </p>
            <div className="saved-delete-actions">
              <button onClick={() => setDeleteId(null)}>Keep It</button>
              <button onClick={handleDelete}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
