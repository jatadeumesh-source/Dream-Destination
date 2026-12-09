
import { useState } from "react";
import "./DistanceCalculator.css";

const cities = [
  { name: "Mumbai", lat: 19.076, lon: 72.8777 },
  { name: "Pune", lat: 18.5204, lon: 73.8567 },
  { name: "Delhi", lat: 28.6139, lon: 77.209 },
  { name: "Jaipur", lat: 26.9124, lon: 75.7873 },
  { name: "Goa", lat: 15.2993, lon: 74.124 },
  { name: "Bengaluru", lat: 12.9716, lon: 77.5946 },
  { name: "Hyderabad", lat: 17.385, lon: 78.4867 },
  { name: "Chennai", lat: 13.0827, lon: 80.2707 },
  { name: "Kolkata", lat: 22.5726, lon: 88.3639 },
  { name: "Ahmedabad", lat: 23.0225, lon: 72.5714 },
  { name: "Solapur", lat: 17.6599, lon: 75.9064 },
  { name: "Nagpur", lat: 21.1458, lon: 79.0882 },
];

function calculateDistance(city1, city2) {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const earthRadius = 6371;

  const latDifference = toRadians(city2.lat - city1.lat);
  const lonDifference = toRadians(city2.lon - city1.lon);

  const a =
    Math.sin(latDifference / 2) ** 2 +
    Math.cos(toRadians(city1.lat)) *
      Math.cos(toRadians(city2.lat)) *
      Math.sin(lonDifference / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadius * c;
}

function DistanceCalculator() {
  const [fromCity, setFromCity] = useState("Mumbai");
  const [toCity, setToCity] = useState("Pune");
  const [distance, setDistance] = useState(null);
  const [error, setError] = useState("");

  const handleCalculate = (e) => {
    e.preventDefault();

    if (fromCity === toCity) {
      setError("Please select two different cities.");
      setDistance(null);
      return;
    }

    const from = cities.find((city) => city.name === fromCity);
    const to = cities.find((city) => city.name === toCity);

    const result = calculateDistance(from, to);

    setDistance(Math.round(result));
    setError("");
  };

  const handleSwap = () => {
    setFromCity(toCity);
    setToCity(fromCity);
    setDistance(null);
    setError("");
  };

  return (
    <div className="distance-page">
      <section className="distance-hero">
        <div className="distance-hero-content">
          <span className="distance-eyebrow">SMART TRAVEL TOOLS</span>
          <h1>Distance Calculator</h1>
          <p>
            Calculate the approximate distance between popular
            Indian cities and plan your next journey.
          </p>
        </div>
      </section>

      <section className="distance-main">
        <div className="distance-card">
          <div className="distance-heading">
            <div className="distance-heading-icon">📏</div>
            <div>
              <h2>Calculate Your Distance</h2>
              <p>Select your starting city and destination.</p>
            </div>
          </div>

          <form onSubmit={handleCalculate}>
            <div className="distance-fields">
              <div className="distance-field">
                <label htmlFor="fromCity">From</label>
                <select
                  id="fromCity"
                  value={fromCity}
                  onChange={(e) => {
                    setFromCity(e.target.value);
                    setDistance(null);
                    setError("");
                  }}
                >
                  {cities.map((city) => (
                    <option key={city.name} value={city.name}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="distance-swap"
                onClick={handleSwap}
                aria-label="Swap cities"
                title="Swap cities"
              >
                ⇄
              </button>

              <div className="distance-field">
                <label htmlFor="toCity">To</label>
                <select
                  id="toCity"
                  value={toCity}
                  onChange={(e) => {
                    setToCity(e.target.value);
                    setDistance(null);
                    setError("");
                  }}
                >
                  {cities.map((city) => (
                    <option key={city.name} value={city.name}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error && <p className="distance-error">{error}</p>}

            <button type="submit" className="distance-calculate-btn">
              Calculate Distance <span>→</span>
            </button>
          </form>

          {distance !== null && (
            <div className="distance-result">
              <span className="distance-result-label">
                APPROXIMATE STRAIGHT-LINE DISTANCE
              </span>
              <h2>
                {distance.toLocaleString("en-IN")} <small>km</small>
              </h2>
              <p>
                {fromCity} <span>→</span> {toCity}
              </p>
              <div className="distance-result-note">
                This is an approximate geographic distance, not
                actual road or travel distance.
              </div>
            </div>
          )}
        </div>

        <div className="distance-info-card">
          <div className="distance-info-icon">🌍</div>
          <h2>How does it work?</h2>
          <p>
            This calculator uses the Haversine formula to estimate
            the geographic distance between two city coordinates.
          </p>

          <div className="distance-info-points">
            <div>
              <span>📍</span>
              <p>Uses city geographic coordinates</p>
            </div>
            <div>
              <span>📐</span>
              <p>Calculates approximate straight-line distance</p>
            </div>
            <div>
              <span>🚗</span>
              <p>Road distance can be added through Maps API</p>
            </div>
          </div>
        </div>
      </section>

      <section className="distance-disclaimer">
        <span>ℹ️</span>
        <p>
          <strong>Note:</strong> The displayed result is a geographic
          estimate. Actual road distance may differ depending on
          roads, routes and travel conditions.
        </p>
      </section>
    </div>
  );
}

export default DistanceCalculator;
