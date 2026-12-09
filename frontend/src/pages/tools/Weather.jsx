
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Weather.css";

const weatherData = {
  Mumbai: {
    temperature: 31,
    condition: "Partly Cloudy",
    icon: "⛅",
    feelsLike: 34,
    humidity: 72,
    wind: 14,
    visibility: 8,
    high: 33,
    low: 26,
    forecast: [
      { day: "Today", icon: "⛅", high: 33, low: 26, condition: "Cloudy" },
      { day: "Tomorrow", icon: "☀️", high: 34, low: 27, condition: "Sunny" },
      { day: "Wednesday", icon: "🌦️", high: 31, low: 25, condition: "Rain" },
      { day: "Thursday", icon: "⛅", high: 32, low: 26, condition: "Cloudy" },
      { day: "Friday", icon: "☀️", high: 34, low: 27, condition: "Sunny" },
    ],
  },
  Delhi: {
    temperature: 28,
    condition: "Sunny",
    icon: "☀️",
    feelsLike: 30,
    humidity: 48,
    wind: 11,
    visibility: 9,
    high: 31,
    low: 21,
    forecast: [
      { day: "Today", icon: "☀️", high: 31, low: 21, condition: "Sunny" },
      { day: "Tomorrow", icon: "⛅", high: 30, low: 20, condition: "Cloudy" },
      { day: "Wednesday", icon: "☀️", high: 32, low: 22, condition: "Sunny" },
      { day: "Thursday", icon: "🌦️", high: 29, low: 20, condition: "Rain" },
      { day: "Friday", icon: "☀️", high: 31, low: 21, condition: "Sunny" },
    ],
  },
  Goa: {
    temperature: 29,
    condition: "Light Rain",
    icon: "🌦️",
    feelsLike: 33,
    humidity: 81,
    wind: 18,
    visibility: 7,
    high: 31,
    low: 25,
    forecast: [
      { day: "Today", icon: "🌦️", high: 31, low: 25, condition: "Rain" },
      { day: "Tomorrow", icon: "⛅", high: 30, low: 25, condition: "Cloudy" },
      { day: "Wednesday", icon: "🌧️", high: 29, low: 24, condition: "Rain" },
      { day: "Thursday", icon: "☀️", high: 32, low: 25, condition: "Sunny" },
      { day: "Friday", icon: "⛅", high: 31, low: 25, condition: "Cloudy" },
    ],
  },
  Pune: {
    temperature: 27,
    condition: "Clear Sky",
    icon: "🌤️",
    feelsLike: 28,
    humidity: 55,
    wind: 10,
    visibility: 10,
    high: 30,
    low: 19,
    forecast: [
      { day: "Today", icon: "🌤️", high: 30, low: 19, condition: "Clear" },
      { day: "Tomorrow", icon: "☀️", high: 31, low: 20, condition: "Sunny" },
      { day: "Wednesday", icon: "⛅", high: 29, low: 19, condition: "Cloudy" },
      { day: "Thursday", icon: "🌦️", high: 28, low: 18, condition: "Rain" },
      { day: "Friday", icon: "☀️", high: 30, low: 20, condition: "Sunny" },
    ],
  },
  Jaipur: {
    temperature: 30,
    condition: "Sunny",
    icon: "☀️",
    feelsLike: 32,
    humidity: 38,
    wind: 9,
    visibility: 10,
    high: 33,
    low: 22,
    forecast: [
      { day: "Today", icon: "☀️", high: 33, low: 22, condition: "Sunny" },
      { day: "Tomorrow", icon: "☀️", high: 34, low: 23, condition: "Sunny" },
      { day: "Wednesday", icon: "⛅", high: 32, low: 21, condition: "Cloudy" },
      { day: "Thursday", icon: "☀️", high: 33, low: 22, condition: "Sunny" },
      { day: "Friday", icon: "🌤️", high: 32, low: 21, condition: "Clear" },
    ],
  },
};

const popularCities = ["Mumbai", "Delhi", "Goa", "Pune", "Jaipur"];

export default function Weather() {
  const [city, setCity] = useState("Mumbai");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const currentWeather = weatherData[city];

  const handleSearch = (e) => {
    e.preventDefault();

    const cityName = search.trim();
    const matchedCity = Object.keys(weatherData).find(
      (item) => item.toLowerCase() === cityName.toLowerCase()
    );

    if (!cityName) {
      setError("Please enter a city name.");
      return;
    }

    if (!matchedCity) {
      setError("Demo data is currently available for Mumbai, Delhi, Goa, Pune and Jaipur.");
      return;
    }

    setCity(matchedCity);
    setSearch("");
    setError("");
  };

  return (
    <div className="weather-page">
      <div className="weather-container">

        <div className="weather-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/travel-tools">Travel Tools</Link>
          <span>/</span>
          <strong>Weather Forecast</strong>
        </div>

        {/* Header */}
        <section className="weather-heading">
          <span className="weather-eyebrow">SMART TRAVEL TOOLS</span>
          <h1>Weather <span>Forecast</span></h1>
          <p>
            Check destination weather conditions and plan your journey
            with confidence.
          </p>
        </section>

        {/* Search */}
        <section className="weather-search-section">
          <form onSubmit={handleSearch} className="weather-search-form">
            <span>📍</span>
            <input
              type="text"
              placeholder="Search Indian city (e.g. Goa, Mumbai)"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setError("");
              }}
            />
            <button type="submit">Search Weather</button>
          </form>

          {error && <p className="weather-error">{error}</p>}

          <div className="weather-popular-cities">
            <span>Popular:</span>
            {popularCities.map((item) => (
              <button
                key={item}
                className={city === item ? "active" : ""}
                onClick={() => {
                  setCity(item);
                  setError("");
                }}
              >
                {item}
              </button>
            ))}
          </div>
        </section>

        {/* Current Weather */}
        <section className="weather-current-card">
          <div className="weather-current-info">
            <span className="weather-card-label">CURRENT WEATHER</span>
            <h2>{city}, India</h2>
            <p className="weather-condition">
              {currentWeather.condition}
            </p>

            <div className="weather-temperature">
              <strong>{currentWeather.temperature}°</strong>
              <span>C</span>
            </div>

            <p className="weather-feels">
              Feels like {currentWeather.feelsLike}°C
            </p>

            <div className="weather-high-low">
              <span>↑ {currentWeather.high}°C</span>
              <span>↓ {currentWeather.low}°C</span>
            </div>
          </div>

          <div className="weather-current-icon">
            <span>{currentWeather.icon}</span>
            <p>{currentWeather.condition}</p>
          </div>
        </section>

        {/* Weather Details */}
        <section className="weather-details-section">
          <div className="weather-section-heading">
            <div>
              <span>WEATHER INFORMATION</span>
              <h2>Today's Highlights</h2>
            </div>
          </div>

          <div className="weather-details-grid">
            <div className="weather-detail-card">
              <span>💧</span>
              <small>Humidity</small>
              <strong>{currentWeather.humidity}%</strong>
            </div>

            <div className="weather-detail-card">
              <span>💨</span>
              <small>Wind Speed</small>
              <strong>{currentWeather.wind} km/h</strong>
            </div>

            <div className="weather-detail-card">
              <span>👁️</span>
              <small>Visibility</small>
              <strong>{currentWeather.visibility} km</strong>
            </div>

            <div className="weather-detail-card">
              <span>🌡️</span>
              <small>Feels Like</small>
              <strong>{currentWeather.feelsLike}°C</strong>
            </div>
          </div>
        </section>

        {/* Forecast */}
        <section className="weather-forecast-section">
          <div className="weather-section-heading">
            <div>
              <span>UPCOMING WEATHER</span>
              <h2>5-Day Forecast</h2>
            </div>
          </div>

          <div className="weather-forecast-grid">
            {currentWeather.forecast.map((day) => (
              <div className="weather-forecast-card" key={day.day}>
                <h3>{day.day}</h3>
                <span className="forecast-icon">{day.icon}</span>
                <p>{day.condition}</p>
                <strong>
                  {day.high}° <span>/ {day.low}°</span>
                </strong>
              </div>
            ))}
          </div>
        </section>

        {/* Travel Tip */}
        <section className="weather-travel-tip">
          <span>💡</span>
          <div>
            <h3>Travel Weather Tip</h3>
            <p>
              Always check weather conditions before starting your trip.
              Carry suitable clothing and essentials according to your
              destination's weather.
            </p>
          </div>
        </section>

        <div className="weather-back-link">
          <Link to="/travel-tools">← Back to Travel Tools</Link>
        </div>

        <p className="weather-demo-note">
          Demo weather information for interface testing only.
          Live weather updates are not connected yet.
        </p>

      </div>
    </div>
  );
}
