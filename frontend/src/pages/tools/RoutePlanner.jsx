
import { useState } from "react";
import "./RoutePlanner.css";

function RoutePlanner() {
  const [form, setForm] = useState({
    start: "",
    destination: "",
    mode: "car",
  });

  const [route, setRoute] = useState(null);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSearch = (e) => {
    e.preventDefault();

    if (!form.start.trim() || !form.destination.trim()) {
      setError("Please enter both starting location and destination.");
      setRoute(null);
      return;
    }

    if (
      form.start.trim().toLowerCase() ===
      form.destination.trim().toLowerCase()
    ) {
      setError("Starting location and destination cannot be the same.");
      setRoute(null);
      return;
    }

    setError("");

    setRoute({
      start: form.start.trim(),
      destination: form.destination.trim(),
      mode: form.mode,
    });
  };

  const modeLabels = {
    car: "Car",
    bike: "Bike",
    walking: "Walking",
  };

  return (
    <div className="route-planner-page">
      <section className="route-hero">
        <div className="route-hero-content">
          <span className="route-eyebrow">SMART TRAVEL TOOLS</span>
          <h1>Plan Your Perfect Route</h1>
          <p>
            Choose your starting point, destination and travel mode
            to prepare your journey.
          </p>
        </div>
      </section>

      <section className="route-main">
        <div className="route-form-card">
          <div className="route-section-heading">
            <span className="route-icon">🗺️</span>
            <div>
              <h2>Route Planner</h2>
              <p>Enter your journey details below.</p>
            </div>
          </div>

          <form onSubmit={handleSearch}>
            <div className="route-input-group">
              <label htmlFor="start">Starting Location</label>
              <div className="route-input-wrapper">
                <span>📍</span>
                <input
                  id="start"
                  type="text"
                  name="start"
                  placeholder="Enter starting city or place"
                  value={form.start}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="route-input-group">
              <label htmlFor="destination">Destination</label>
              <div className="route-input-wrapper">
                <span>🏁</span>
                <input
                  id="destination"
                  type="text"
                  name="destination"
                  placeholder="Enter your destination"
                  value={form.destination}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="route-input-group">
              <label>Choose Travel Mode</label>
              <div className="travel-mode-options">
                <button
                  type="button"
                  className={form.mode === "car" ? "mode-option active" : "mode-option"}
                  onClick={() => setForm({ ...form, mode: "car" })}
                >
                  🚗 <span>Car</span>
                </button>

                <button
                  type="button"
                  className={form.mode === "bike" ? "mode-option active" : "mode-option"}
                  onClick={() => setForm({ ...form, mode: "bike" })}
                >
                  🏍️ <span>Bike</span>
                </button>

                <button
                  type="button"
                  className={form.mode === "walking" ? "mode-option active" : "mode-option"}
                  onClick={() => setForm({ ...form, mode: "walking" })}
                >
                  🚶 <span>Walking</span>
                </button>
              </div>
            </div>

            {error && <p className="route-error">{error}</p>}

            <button type="submit" className="route-search-btn">
              Search Route <span>→</span>
            </button>
          </form>
        </div>

        <div className="route-map-card">
          <div className="route-map-placeholder">
            <div className="map-decoration map-decoration-one"></div>
            <div className="map-decoration map-decoration-two"></div>
            <div className="map-pin">📍</div>
            <div className="map-route-line"></div>
            <div className="map-pin map-pin-end">🏁</div>

            <div className="map-placeholder-text">
              <span>MAP PREVIEW</span>
              <h3>Your Journey Starts Here</h3>
              <p>
                Your route map will appear here after map service
                integration.
              </p>
            </div>
          </div>
          <div className="map-provider-note">
            <span>ℹ️</span>
            Google Maps / Mapbox integration planned
          </div>
        </div>
      </section>

      {route && (
        <section className="route-result-section">
          <div className="route-result-heading">
            <span>YOUR JOURNEY</span>
            <h2>Route Preview</h2>
            <p>This is a sample preview, not live navigation data.</p>
          </div>

          <div className="route-result-card">
            <div className="route-location">
              <span className="location-dot start-dot"></span>
              <div>
                <small>STARTING POINT</small>
                <h3>{route.start}</h3>
              </div>
            </div>

            <div className="route-connector"></div>

            <div className="route-location">
              <span className="location-dot end-dot"></span>
              <div>
                <small>DESTINATION</small>
                <h3>{route.destination}</h3>
              </div>
            </div>

            <div className="route-mode-summary">
              <span>Selected Travel Mode</span>
              <strong>
                {route.mode === "car" && "🚗 "}
                {route.mode === "bike" && "🏍️ "}
                {route.mode === "walking" && "🚶 "}
                {modeLabels[route.mode]}
              </strong>
            </div>

            <div className="route-demo-notice">
              Live distance, travel time and turn-by-turn directions
              will be available after Maps API integration.
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default RoutePlanner;
