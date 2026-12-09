
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./SavedItineraries.css";

export default function SavedItineraries() {
  const navigate = useNavigate();

  const [trips, setTrips] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedTrip, setSelectedTrip] = useState(null);

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = () => {
    try {
      const savedTrips = JSON.parse(
        localStorage.getItem("dreamDestinationSavedTrips") || "[]"
      );

      setTrips(Array.isArray(savedTrips) ? savedTrips : []);
    } catch {
      setTrips([]);
    }
  };

  const deleteTrip = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this saved trip?"
    );

    if (!confirmed) return;

    const updatedTrips = trips.filter((trip) => trip.id !== id);

    localStorage.setItem(
      "dreamDestinationSavedTrips",
      JSON.stringify(updatedTrips)
    );

    setTrips(updatedTrips);

    if (selectedTrip?.id === id) {
      setSelectedTrip(null);
    }
  };

  const editTrip = (trip) => {
    localStorage.setItem(
      "dreamDestinationTripDetails",
      JSON.stringify(trip)
    );

    navigate("/edit-itinerary", {
      state: { trip },
    });
  };

  const viewTrip = (trip) => {
    setSelectedTrip(trip);
  };

  const filteredTrips = trips.filter((trip) => {
    const matchesSearch = (trip.destination || "")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" ||
      (trip.travelStyle || "").toLowerCase() ===
        filter.toLowerCase();

    return matchesSearch && matchesFilter;
  });

  const formatDate = (date) => {
    if (!date) return "Not selected";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  };

  const formatBudget = (budget) => {
    return Number(budget || 0).toLocaleString("en-IN");
  };

  return (
    <div className="saved-itineraries-page">
      <div className="saved-itineraries-container">

        <div className="saved-itineraries-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/ai-trip-planner">AI Trip Planner</Link>
          <span>/</span>
          <strong>Saved Itineraries</strong>
        </div>

        <section className="saved-itineraries-hero">
          <div>
            <span className="saved-itineraries-eyebrow">
              YOUR TRAVEL COLLECTION
            </span>

            <h1>
              Your Saved <span>Itineraries</span>
            </h1>

            <p>
              All your dream journeys in one place.
              Revisit, manage and customize your saved travel plans.
            </p>

            <Link to="/ai-trip-planner">
              + Create New Trip
            </Link>
          </div>

          <div className="saved-hero-icon">🧳</div>
        </section>

        <section className="saved-itineraries-content">

          <div className="saved-itineraries-heading">
            <div>
              <span>YOUR COLLECTION</span>
              <h2>My Travel Plans</h2>
              <p>
                {trips.length} saved {trips.length === 1 ? "trip" : "trips"}
              </p>
            </div>
          </div>

          <div className="saved-itineraries-toolbar">
            <div className="saved-search-box">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search destination..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All Travel Styles</option>
              <option value="Relaxation">Relaxation</option>
              <option value="Adventure">Adventure</option>
              <option value="Family">Family</option>
              <option value="Romantic">Romantic</option>
              <option value="Cultural">Cultural</option>
              <option value="Luxury">Luxury</option>
            </select>
          </div>

          {filteredTrips.length > 0 ? (
            <div className="saved-itineraries-grid">
              {filteredTrips.map((trip) => (
                <article className="saved-trip-card" key={trip.id}>

                  <div className="saved-trip-image">
                    <span>🌴</span>
                    <span className="saved-trip-badge">
                      Saved Trip
                    </span>

                    <button
                      className="saved-delete-btn"
                      onClick={() => deleteTrip(trip.id)}
                      title="Delete trip"
                    >
                      🗑
                    </button>
                  </div>

                  <div className="saved-trip-details">
                    <span className="saved-trip-category">
                      {trip.travelStyle || "Travel Plan"}
                    </span>

                    <h3>{trip.destination || "Dream Destination"}</h3>

                    <p className="saved-trip-location">
                      📍 {trip.destination || "India"}, India
                    </p>

                    <div className="saved-trip-meta">
                      <span>📅 {formatDate(trip.startDate)}</span>
                      <span>👥 {trip.travelers || 2} Travelers</span>
                    </div>

                    <div className="saved-trip-budget">
                      <small>Estimated Budget</small>
                      <strong>₹{formatBudget(trip.budget)}</strong>
                    </div>

                    <div className="saved-trip-actions">
                      <button
                        className="saved-view-btn"
                        onClick={() => viewTrip(trip)}
                      >
                        View Details
                      </button>

                      <button
                        className="saved-edit-btn"
                        onClick={() => editTrip(trip)}
                      >
                        ✎ Edit
                      </button>
                    </div>
                  </div>

                </article>
              ))}
            </div>
          ) : (
            <div className="saved-empty-state">
              <span>🧳</span>

              <h3>
                {trips.length === 0
                  ? "No Saved Trips Yet"
                  : "No Matching Trips Found"}
              </h3>

              <p>
                {trips.length === 0
                  ? "Start planning your dream journey and save your favorite itineraries here."
                  : "Try another destination or change your travel style filter."}
              </p>

              {trips.length === 0 && (
                <Link to="/ai-trip-planner">
                  Start Planning →
                </Link>
              )}
            </div>
          )}

        </section>

        <div className="saved-itineraries-footer">
          <Link to="/ai-trip-planner">
            ← Back to AI Trip Planner
          </Link>

          <Link to="/">
            Back to Home
          </Link>
        </div>

      </div>

      {selectedTrip && (
        <div
          className="saved-trip-modal-overlay"
          onClick={() => setSelectedTrip(null)}
        >
          <div
            className="saved-trip-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="saved-trip-modal-header">
              <div>
                <span>YOUR SAVED JOURNEY</span>
                <h2>{selectedTrip.destination}</h2>
              </div>

              <button onClick={() => setSelectedTrip(null)}>
                ×
              </button>
            </div>

            <div className="saved-trip-modal-content">
              <div>
                <small>Travel Dates</small>
                <strong>
                  {formatDate(selectedTrip.startDate)} -{" "}
                  {formatDate(selectedTrip.endDate)}
                </strong>
              </div>

              <div>
                <small>Travelers</small>
                <strong>{selectedTrip.travelers || 2} People</strong>
              </div>

              <div>
                <small>Budget</small>
                <strong>₹{formatBudget(selectedTrip.budget)}</strong>
              </div>

              <div>
                <small>Travel Style</small>
                <strong>{selectedTrip.travelStyle || "Not selected"}</strong>
              </div>

              <div>
                <small>Transport</small>
                <strong>{selectedTrip.transport || "Not selected"}</strong>
              </div>

              <div>
                <small>Interests</small>
                <strong>
                  {Array.isArray(selectedTrip.interests)
                    ? selectedTrip.interests.join(", ")
                    : selectedTrip.interests || "Not selected"}
                </strong>
              </div>
            </div>

            <div className="saved-trip-modal-actions">
              <button
                onClick={() => editTrip(selectedTrip)}
              >
                ✎ Edit Itinerary
              </button>

              <button
                onClick={() => setSelectedTrip(null)}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
