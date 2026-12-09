
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./LocalTime.css";

const cities = [
  { name: "Mumbai", country: "India", timezone: "Asia/Kolkata", flag: "🇮🇳" },
  { name: "London", country: "United Kingdom", timezone: "Europe/London", flag: "🇬🇧" },
  { name: "New York", country: "United States", timezone: "America/New_York", flag: "🇺🇸" },
  { name: "Dubai", country: "UAE", timezone: "Asia/Dubai", flag: "🇦🇪" },
  { name: "Tokyo", country: "Japan", timezone: "Asia/Tokyo", flag: "🇯🇵" },
  { name: "Singapore", country: "Singapore", timezone: "Asia/Singapore", flag: "🇸🇬" },
  { name: "Sydney", country: "Australia", timezone: "Australia/Sydney", flag: "🇦🇺" },
  { name: "Paris", country: "France", timezone: "Europe/Paris", flag: "🇫🇷" },
];

export default function LocalTime() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [format, setFormat] = useState("12");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const getTime = (timezone) =>
    new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: format === "12",
    }).format(currentTime);

  const getDate = (timezone) =>
    new Intl.DateTimeFormat("en-IN", {
      timeZone: timezone,
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(currentTime);

  const getTimeZoneName = (timezone) => {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      timeZoneName: "short",
    }).formatToParts(currentTime);

    return parts.find((part) => part.type === "timeZoneName")?.value || timezone;
  };

  const filteredCities = cities.filter((city) =>
    `${city.name} ${city.country}`.toLowerCase().includes(search.toLowerCase())
  );

  const indiaTime = cities[0];

  return (
    <div className="local-time-page">
      <div className="local-time-container">

        {/* Breadcrumb */}
        <div className="local-time-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/travel-tools">Travel Tools</Link>
          <span>/</span>
          <strong>Local Time</strong>
        </div>

        {/* Heading */}
        <section className="local-time-heading">
          <span>SMART TRAVEL TOOLS</span>
          <h1>World <strong>Clock</strong></h1>
          <p>
            Explore current local times across popular destinations
            and plan international travel with ease.
          </p>
        </section>

        {/* India Main Clock */}
        <section className="local-time-main-card">
          <div className="local-time-main-info">
            <span className="local-time-label">INDIAN STANDARD TIME</span>
            <h2>🇮🇳 Mumbai, India</h2>
            <p>{getDate(indiaTime.timezone)}</p>

            <div className="local-time-digital">
              {getTime(indiaTime.timezone)}
            </div>

            <span className="local-time-zone">
              {getTimeZoneName(indiaTime.timezone)} · Asia/Kolkata
            </span>
          </div>

          <div className="local-time-main-icon">🌏</div>
        </section>

        {/* Format Toggle */}
        <section className="local-time-format-section">
          <div>
            <h2>Global Time Zones</h2>
            <p>Current time in popular travel destinations</p>
          </div>

          <div className="local-time-format-toggle">
            <button
              className={format === "12" ? "active" : ""}
              onClick={() => setFormat("12")}
            >
              12 Hour
            </button>
            <button
              className={format === "24" ? "active" : ""}
              onClick={() => setFormat("24")}
            >
              24 Hour
            </button>
          </div>
        </section>

        {/* Search */}
        <div className="local-time-search">
          <span>🔍</span>
          <input
            type="text"
            placeholder="Search city or country..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* City Cards */}
        <section className="local-time-city-grid">
          {filteredCities.map((city) => (
            <div className="local-time-city-card" key={city.timezone}>
              <div className="local-time-city-top">
                <span className="local-time-flag">{city.flag}</span>
                <span className="local-time-zone-badge">
                  {getTimeZoneName(city.timezone)}
                </span>
              </div>

              <h3>{city.name}</h3>
              <p className="local-time-country">{city.country}</p>

              <div className="local-time-city-clock">
                {getTime(city.timezone)}
              </div>

              <p className="local-time-city-date">
                {getDate(city.timezone)}
              </p>

              <div className="local-time-city-footer">
                <span>🌐 Local Time</span>
                <span>{city.timezone}</span>
              </div>
            </div>
          ))}

          {filteredCities.length === 0 && (
            <div className="local-time-no-results">
              <span>🌍</span>
              <h3>No city found</h3>
              <p>Try searching another city or country.</p>
            </div>
          )}
        </section>

        {/* Travel Tip */}
        <section className="local-time-tip">
          <span>💡</span>
          <div>
            <h3>International Travel Tip</h3>
            <p>
              Check the local time of your destination before booking
              flights, arranging airport transfers or scheduling calls.
              Time differences may also affect your travel itinerary.
            </p>
          </div>
        </section>

        <div className="local-time-back-link">
          <Link to="/travel-tools">← Back to Travel Tools</Link>
        </div>

      </div>
    </div>
  );
}
