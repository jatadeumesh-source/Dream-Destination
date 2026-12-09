
import { useState } from "react";
import { Link } from "react-router-dom";
import "./TravelPreferences.css";

const initialPreferences = {
  destinations: ["Goa", "Kerala"],
  interests: ["Adventure", "Nature", "Beaches"],
  budget: 50000,
  travelStyle: "Comfort",
  accommodation: "Luxury Hotels",
  transport: "Flight",
  food: ["Vegetarian"],
  tripDuration: "5-7 Days",
  travelWith: "Friends",
  notifications: {
    offers: true,
    recommendations: true,
    priceAlerts: true,
    newsletters: false,
  },
};

const destinationOptions = [
  "Goa", "Kerala", "Manali", "Ladakh",
  "Rajasthan", "Kashmir", "Andaman", "Maharashtra",
  "Himachal Pradesh", "Uttarakhand", "Sikkim", "Tamil Nadu",
];

const interestOptions = [
  { name: "Adventure", icon: "🏔️" },
  { name: "Nature", icon: "🌿" },
  { name: "Beaches", icon: "🏖️" },
  { name: "Culture & Heritage", icon: "🏛️" },
  { name: "Food & Cuisine", icon: "🍽️" },
  { name: "Wildlife", icon: "🐘" },
  { name: "Spiritual", icon: "🛕" },
  { name: "Photography", icon: "📸" },
  { name: "Shopping", icon: "🛍️" },
  { name: "Relaxation", icon: "🧘" },
];

export default function TravelPreferences() {
  const [preferences, setPreferences] = useState(initialPreferences);
  const [saved, setSaved] = useState(false);

  const toggleArrayValue = (key, value) => {
    setPreferences((previous) => ({
      ...previous,
      [key]: previous[key].includes(value)
        ? previous[key].filter((item) => item !== value)
        : [...previous[key], value],
    }));
    setSaved(false);
  };

  const updatePreference = (key, value) => {
    setPreferences((previous) => ({
      ...previous,
      [key]: value,
    }));
    setSaved(false);
  };

  const updateNotification = (key) => {
    setPreferences((previous) => ({
      ...previous,
      notifications: {
        ...previous.notifications,
        [key]: !previous.notifications[key],
      },
    }));
    setSaved(false);
  };

  const handleSave = (event) => {
    event.preventDefault();
    localStorage.setItem(
      "dreamDestinationTravelPreferences",
      JSON.stringify(preferences)
    );
    setSaved(true);
  };

  const handleReset = () => {
    setPreferences(initialPreferences);
    localStorage.removeItem("dreamDestinationTravelPreferences");
    setSaved(false);
  };

  return (
    <div className="travel-preferences-page">
      <div className="tp-page-header">
        <div>
          <span className="tp-eyebrow">PERSONALISE YOUR JOURNEY</span>
          <h1>Travel Preferences</h1>
          <p>
            Tell us what you love. We will help you discover travel
            experiences that match your style.
          </p>
        </div>
        <Link to="/user/dashboard" className="tp-back-link">
          ← Dashboard
        </Link>
      </div>

      <section className="tp-hero">
        <div className="tp-hero-content">
          <span>✦ YOUR TRAVEL, YOUR WAY</span>
          <h2>Every journey should feel like yours.</h2>
          <p>
            Personalise your travel preferences to receive better
            recommendations and smarter trip suggestions.
          </p>
          <div className="tp-hero-points">
            <span>✓ Personalised trips</span>
            <span>✓ Better recommendations</span>
            <span>✓ Smarter planning</span>
          </div>
        </div>
        <div className="tp-hero-art">✈️</div>
      </section>

      <form onSubmit={handleSave}>
        <section className="tp-section">
          <div className="tp-section-heading">
            <div className="tp-heading-icon">📍</div>
            <div>
              <h2>Favourite Destinations</h2>
              <p>Choose the places you would love to explore.</p>
            </div>
          </div>

          <div className="tp-destination-grid">
            {destinationOptions.map((destination) => (
              <button
                type="button"
                key={destination}
                className={`tp-destination-chip ${
                  preferences.destinations.includes(destination)
                    ? "active"
                    : ""
                }`}
                onClick={() =>
                  toggleArrayValue("destinations", destination)
                }
              >
                {preferences.destinations.includes(destination) ? "✓" : "+"}
                {destination}
              </button>
            ))}
          </div>
        </section>

        <section className="tp-section">
          <div className="tp-section-heading">
            <div className="tp-heading-icon">❤️</div>
            <div>
              <h2>Your Travel Interests</h2>
              <p>Select the experiences that excite you most.</p>
            </div>
          </div>

          <div className="tp-interest-grid">
            {interestOptions.map((interest) => (
              <button
                type="button"
                key={interest.name}
                className={`tp-interest-card ${
                  preferences.interests.includes(interest.name)
                    ? "active"
                    : ""
                }`}
                onClick={() =>
                  toggleArrayValue("interests", interest.name)
                }
              >
                <span className="tp-interest-icon">{interest.icon}</span>
                <strong>{interest.name}</strong>
                <span className="tp-interest-check">
                  {preferences.interests.includes(interest.name) ? "✓" : "+"}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="tp-section">
          <div className="tp-section-heading">
            <div className="tp-heading-icon">💰</div>
            <div>
              <h2>Travel Budget</h2>
              <p>Set your preferred estimated budget per trip.</p>
            </div>
          </div>

          <div className="tp-budget-card">
            <div className="tp-budget-top">
              <div>
                <span>Your preferred budget</span>
                <h3>
                  ₹{preferences.budget.toLocaleString("en-IN")}
                </h3>
              </div>
              <span className="tp-budget-tag">Per Trip</span>
            </div>

            <input
              type="range"
              min="5000"
              max="200000"
              step="5000"
              value={preferences.budget}
              onChange={(event) =>
                updatePreference("budget", Number(event.target.value))
              }
              className="tp-budget-slider"
            />

            <div className="tp-budget-range">
              <span>₹5,000</span>
              <span>₹2,00,000+</span>
            </div>

            <div className="tp-budget-presets">
              {[
                { label: "Budget", value: 15000 },
                { label: "Standard", value: 30000 },
                { label: "Premium", value: 75000 },
                { label: "Luxury", value: 150000 },
              ].map((item) => (
                <button
                  type="button"
                  key={item.label}
                  className={
                    preferences.budget === item.value ? "active" : ""
                  }
                  onClick={() => updatePreference("budget", item.value)}
                >
                  <strong>{item.label}</strong>
                  <span>₹{item.value.toLocaleString("en-IN")}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="tp-section">
          <div className="tp-section-heading">
            <div className="tp-heading-icon">🧭</div>
            <div>
              <h2>Travel Style</h2>
              <p>What kind of traveller are you?</p>
            </div>
          </div>

          <div className="tp-option-grid">
            {[
              ["Budget", "💸", "Affordable and value-focused"],
              ["Comfort", "🌿", "Balanced comfort and experience"],
              ["Luxury", "✨", "Premium and exclusive experiences"],
              ["Adventure", "🧗", "Active and thrilling journeys"],
            ].map(([value, icon, description]) => (
              <button
                type="button"
                key={value}
                className={`tp-option-card ${
                  preferences.travelStyle === value ? "active" : ""
                }`}
                onClick={() => updatePreference("travelStyle", value)}
              >
                <span>{icon}</span>
                <strong>{value}</strong>
                <small>{description}</small>
              </button>
            ))}
          </div>
        </section>

        <section className="tp-section">
          <div className="tp-section-heading">
            <div className="tp-heading-icon">🏨</div>
            <div>
              <h2>Stay & Transport</h2>
              <p>Select your preferred accommodation and transport.</p>
            </div>
          </div>

          <div className="tp-two-column">
            <div className="tp-field-group">
              <label>Preferred Accommodation</label>
              <select
                value={preferences.accommodation}
                onChange={(event) =>
                  updatePreference("accommodation", event.target.value)
                }
              >
                <option>Luxury Hotels</option>
                <option>Standard Hotels</option>
                <option>Resorts</option>
                <option>Homestays</option>
                <option>Hostels</option>
                <option>Villas</option>
              </select>
            </div>

            <div className="tp-field-group">
              <label>Preferred Transport</label>
              <select
                value={preferences.transport}
                onChange={(event) =>
                  updatePreference("transport", event.target.value)
                }
              >
                <option>Flight</option>
                <option>Train</option>
                <option>Private Car</option>
                <option>Bus</option>
                <option>Self Drive</option>
              </select>
            </div>

            <div className="tp-field-group">
              <label>Preferred Trip Duration</label>
              <select
                value={preferences.tripDuration}
                onChange={(event) =>
                  updatePreference("tripDuration", event.target.value)
                }
              >
                <option>1-3 Days</option>
                <option>4-5 Days</option>
                <option>5-7 Days</option>
                <option>8-10 Days</option>
                <option>More than 10 Days</option>
              </select>
            </div>

            <div className="tp-field-group">
              <label>Usually Travel With</label>
              <select
                value={preferences.travelWith}
                onChange={(event) =>
                  updatePreference("travelWith", event.target.value)
                }
              >
                <option>Solo</option>
                <option>Family</option>
                <option>Friends</option>
                <option>Partner</option>
                <option>Group</option>
              </select>
            </div>
          </div>
        </section>

        <section className="tp-section">
          <div className="tp-section-heading">
            <div className="tp-heading-icon">🍽️</div>
            <div>
              <h2>Food Preferences</h2>
              <p>Select your preferred food options.</p>
            </div>
          </div>

          <div className="tp-food-options">
            {["Vegetarian", "Non-Vegetarian", "Vegan", "Jain Food", "No Preference"].map(
              (food) => (
                <button
                  type="button"
                  key={food}
                  className={`tp-food-chip ${
                    preferences.food.includes(food) ? "active" : ""
                  }`}
                  onClick={() => toggleArrayValue("food", food)}
                >
                  {preferences.food.includes(food) ? "✓" : "+"} {food}
                </button>
              )
            )}
          </div>
        </section>

        <section className="tp-section">
          <div className="tp-section-heading">
            <div className="tp-heading-icon">🔔</div>
            <div>
              <h2>Notification Preferences</h2>
              <p>Choose what kind of travel updates you want to receive.</p>
            </div>
          </div>

          <div className="tp-notification-list">
            {[
              ["offers", "Special Offers & Deals", "Get updates about travel offers and discounts."],
              ["recommendations", "Travel Recommendations", "Receive personalised destination suggestions."],
              ["priceAlerts", "Price Alerts", "Get notified about relevant package price updates."],
              ["newsletters", "Travel Newsletter", "Receive travel inspiration and destination stories."],
            ].map(([key, title, description]) => (
              <div className="tp-notification-row" key={key}>
                <div>
                  <strong>{title}</strong>
                  <p>{description}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={preferences.notifications[key]}
                  className={`tp-switch ${
                    preferences.notifications[key] ? "on" : ""
                  }`}
                  onClick={() => updateNotification(key)}
                >
                  <span />
                </button>
              </div>
            ))}
          </div>
        </section>

        <div className="tp-save-bar">
          <div>
            <strong>Make every trip more personal.</strong>
            <p>Your preferences help us improve your travel recommendations.</p>
          </div>
          <div className="tp-save-actions">
            <button
              type="button"
              className="tp-reset-btn"
              onClick={handleReset}
            >
              Reset
            </button>
            <button type="submit" className="tp-save-btn">
              Save Preferences →
            </button>
          </div>
        </div>

        {saved && (
          <div className="tp-success-message" role="status">
            ✓ Your travel preferences have been saved successfully!
          </div>
        )}
      </form>
    </div>
  );
}
