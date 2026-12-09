
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./AITripPlanner.css";

export default function AITripPlanner() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    destination: "",
    startDate: "",
    endDate: "",
    travelers: "2",
    budget: "30000",
    travelStyle: "Adventure",
    interests: [],
    transport: "Flight",
  });

  const [loading, setLoading] = useState(false);

  const interestOptions = [
    "Adventure",
    "Nature",
    "Beaches",
    "History",
    "Culture",
    "Food",
    "Shopping",
    "Wildlife",
    "Photography",
    "Relaxation",
  ];

  const updateField = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const toggleInterest = (interest) => {
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((item) => item !== interest)
        : [...prev.interests, interest],
    }));
  };

  const handleGenerate = (e) => {
    e.preventDefault();

    if (!form.destination.trim() || !form.startDate || !form.endDate) {
      alert("Please complete destination and travel dates.");
      return;
    }

    if (new Date(form.endDate) < new Date(form.startDate)) {
      alert("End date cannot be before start date.");
      return;
    }

    if (Number(form.budget) < 1000) {
      alert("Please enter a valid budget of at least ₹1,000.");
      return;
    }

    setLoading(true);

    // Frontend demo navigation. Actual AI integration will be added later.
    setTimeout(() => {
      navigate("/trip-planner-results", {
        state: {
          trip: {
            ...form,
            destination: form.destination.trim(),
          },
        },
      });
    }, 1200);
  };

  const resetPlanner = () => {
    setForm({
      destination: "",
      startDate: "",
      endDate: "",
      travelers: "2",
      budget: "30000",
      travelStyle: "Adventure",
      interests: [],
      transport: "Flight",
    });

    setLoading(false);
  };

  return (
    <div className="ai-planner-page">
      <section className="ai-planner-hero">
        <div className="ai-hero-content">
          <span className="ai-hero-label">✦ SMART TRAVEL EXPERIENCE</span>

          <h1>
            Plan Your Dream Trip
            <span> with AI</span>
          </h1>

          <p>
            Tell us your travel preferences and create a personalized
            travel plan for exploring incredible India.
          </p>

          <div className="ai-hero-features">
            <span>✦ Personalized Plans</span>
            <span>✦ Smart Suggestions</span>
            <span>✦ Easy Planning</span>
          </div>
        </div>

        <div className="ai-hero-art">
          <div className="ai-orbit orbit-one" />
          <div className="ai-orbit orbit-two" />
          <div className="ai-hero-emoji">🧳</div>
          <span className="ai-floating-icon">✈️</span>
          <span className="ai-floating-icon second">📍</span>
          <span className="ai-floating-icon third">🌴</span>
        </div>
      </section>

      <div className="ai-planner-container">
        <div className="ai-planner-intro">
          <span>YOUR JOURNEY STARTS HERE</span>
          <h2>Let's plan your perfect getaway</h2>
          <p>Customize your trip with a few simple details.</p>
        </div>

        <form className="ai-planner-form" onSubmit={handleGenerate}>
          <div className="ai-form-section">
            <div className="ai-section-heading">
              <span className="ai-section-number">01</span>
              <div>
                <h3>Where do you want to go?</h3>
                <p>Choose your dream destination in India.</p>
              </div>
            </div>

            <div className="ai-field">
              <label>Destination *</label>
              <input
                type="text"
                placeholder="Example: Goa, Manali, Kerala..."
                value={form.destination}
                onChange={(e) => updateField("destination", e.target.value)}
                required
              />
            </div>
          </div>

          <div className="ai-form-section">
            <div className="ai-section-heading">
              <span className="ai-section-number">02</span>
              <div>
                <h3>When are you travelling?</h3>
                <p>Select your preferred travel dates.</p>
              </div>
            </div>

            <div className="ai-fields-grid">
              <div className="ai-field">
                <label>Start Date *</label>
                <input
                  type="date"
                  value={form.startDate}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => updateField("startDate", e.target.value)}
                  required
                />
              </div>

              <div className="ai-field">
                <label>End Date *</label>
                <input
                  type="date"
                  value={form.endDate}
                  min={form.startDate || new Date().toISOString().split("T")[0]}
                  onChange={(e) => updateField("endDate", e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          <div className="ai-form-section">
            <div className="ai-section-heading">
              <span className="ai-section-number">03</span>
              <div>
                <h3>Who is travelling?</h3>
                <p>Tell us about your travel group.</p>
              </div>
            </div>

            <div className="ai-fields-grid">
              <div className="ai-field">
                <label>Number of Travellers</label>
                <select
                  value={form.travelers}
                  onChange={(e) => updateField("travelers", e.target.value)}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => (
                    <option key={number} value={number}>
                      {number} {number === 1 ? "Traveller" : "Travellers"}
                    </option>
                  ))}
                </select>
              </div>

              <div className="ai-field">
                <label>Total Budget (₹)</label>
                <input
                  type="number"
                  min="1000"
                  value={form.budget}
                  onChange={(e) => updateField("budget", e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          <div className="ai-form-section">
            <div className="ai-section-heading">
              <span className="ai-section-number">04</span>
              <div>
                <h3>What is your travel style?</h3>
                <p>Select the type of holiday you prefer.</p>
              </div>
            </div>

            <div className="ai-style-options">
              {[
                ["Adventure", "🏔️"],
                ["Luxury", "✨"],
                ["Relaxation", "🌴"],
                ["Budget", "💰"],
                ["Family", "👨‍👩‍👧"],
                ["Romantic", "❤️"],
              ].map(([style, icon]) => (
                <button
                  type="button"
                  key={style}
                  className={`ai-style-option ${
                    form.travelStyle === style ? "selected" : ""
                  }`}
                  onClick={() => updateField("travelStyle", style)}
                >
                  <span>{icon}</span>
                  {style}
                </button>
              ))}
            </div>
          </div>

          <div className="ai-form-section">
            <div className="ai-section-heading">
              <span className="ai-section-number">05</span>
              <div>
                <h3>What interests you?</h3>
                <p>Select one or more activities you enjoy.</p>
              </div>
            </div>

            <div className="ai-interest-options">
              {interestOptions.map((interest) => (
                <button
                  type="button"
                  key={interest}
                  className={`ai-interest-chip ${
                    form.interests.includes(interest) ? "selected" : ""
                  }`}
                  onClick={() => toggleInterest(interest)}
                >
                  {form.interests.includes(interest) ? "✓ " : "+ "}
                  {interest}
                </button>
              ))}
            </div>
          </div>

          <div className="ai-form-section">
            <div className="ai-section-heading">
              <span className="ai-section-number">06</span>
              <div>
                <h3>Preferred Transportation</h3>
                <p>How would you like to travel?</p>
              </div>
            </div>

            <div className="ai-transport-options">
              {[
                ["Flight", "✈️"],
                ["Train", "🚆"],
                ["Car", "🚗"],
                ["Bus", "🚌"],
              ].map(([transport, icon]) => (
                <button
                  type="button"
                  key={transport}
                  className={`ai-transport-option ${
                    form.transport === transport ? "selected" : ""
                  }`}
                  onClick={() => updateField("transport", transport)}
                >
                  <span>{icon}</span>
                  {transport}
                </button>
              ))}
            </div>
          </div>

          <div className="ai-form-actions">
            <button
              type="button"
              className="ai-reset-btn"
              onClick={resetPlanner}
              disabled={loading}
            >
              Reset Form
            </button>

            <button
              type="submit"
              className="ai-generate-btn"
              disabled={loading}
            >
              {loading ? "Creating Your Plan..." : "✦ Generate My Trip Plan"}
            </button>
          </div>
        </form>

        <div className="ai-planner-bottom">
          <span>✦</span>
          <div>
            <h3>Need help planning your journey?</h3>
            <p>
              Our AI Travel Assistant will help you explore your options.
            </p>
          </div>
          <Link to="/ai-travel-assistant">Chat with AI →</Link>
        </div>
      </div>
    </div>
  );
}
