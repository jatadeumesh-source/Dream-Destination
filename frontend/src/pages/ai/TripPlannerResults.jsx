
import { useLocation, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "./TripPlannerResults.css";

const demoTrip = {
  destination: "Goa",
  startDate: "",
  endDate: "",
  travelers: "2",
  budget: "30000",
  travelStyle: "Relaxation",
  interests: ["Beaches", "Food", "Sightseeing"],
  transport: "Flight",
};

const demoDays = [
  {
    id: 1,
    title: "Arrival & Local Exploration",
    activities: [
      { time: "09:00 AM", title: "Hotel Check-in", location: "Goa Hotel", type: "Stay", duration: "1 hour" },
      { time: "11:00 AM", title: "Explore Calangute Beach", location: "Calangute Beach", type: "Sightseeing", duration: "2 hours" },
      { time: "02:00 PM", title: "Lunch at Beach Restaurant", location: "Baga", type: "Food", duration: "1 hour" },
    ],
  },
  {
    id: 2,
    title: "Beaches & Adventure",
    activities: [
      { time: "08:00 AM", title: "Visit Baga Beach", location: "Baga Beach", type: "Sightseeing", duration: "2 hours" },
      { time: "12:00 PM", title: "Water Sports Adventure", location: "Baga Beach", type: "Adventure", duration: "2 hours" },
      { time: "04:00 PM", title: "Sunset Experience", location: "Anjuna Beach", type: "Sightseeing", duration: "1 hour" },
    ],
  },
  {
    id: 3,
    title: "Culture & Heritage",
    activities: [
      { time: "09:00 AM", title: "Visit Fort Aguada", location: "Candolim", type: "Sightseeing", duration: "2 hours" },
      { time: "01:00 PM", title: "Explore Panaji", location: "Panaji", type: "Sightseeing", duration: "2 hours" },
      { time: "05:00 PM", title: "Local Shopping", location: "Goa Market", type: "Shopping", duration: "1 hour" },
    ],
  },
  {
    id: 4,
    title: "Relaxation & Departure",
    activities: [
      { time: "09:00 AM", title: "Breakfast & Leisure", location: "Hotel", type: "Food", duration: "1 hour" },
      { time: "11:00 AM", title: "Beach Walk", location: "Miramar Beach", type: "Sightseeing", duration: "1 hour" },
      { time: "02:00 PM", title: "Departure", location: "Goa Airport", type: "Transport", duration: "2 hours" },
    ],
  },
];

function formatDate(date) {
  if (!date) return "Not selected";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function TripPlannerResults() {
  const location = useLocation();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(() => {
    return location.state?.trip || demoTrip;
  });

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (location.state?.trip) {
      setTrip(location.state.trip);
      localStorage.setItem(
        "dreamDestinationTripDetails",
        JSON.stringify(location.state.trip)
      );
    } else {
      const storedTrip = localStorage.getItem(
        "dreamDestinationTripDetails"
      );

      if (storedTrip) {
        try {
          setTrip(JSON.parse(storedTrip));
        } catch {
          setTrip(demoTrip);
        }
      }
    }
  }, [location.state]);

  const destination = trip.destination || "Goa";
  const travelers = Number(trip.travelers) || 2;
  const budget = Number(trip.budget) || 30000;

  const interests = Array.isArray(trip.interests)
    ? trip.interests
    : trip.interests
      ? [trip.interests]
      : [];

  const saveTrip = () => {
    const existingTrips = JSON.parse(
      localStorage.getItem("dreamDestinationSavedTrips") || "[]"
    );

    const newTrip = {
      ...trip,
      id: Date.now(),
      destination,
      savedAt: new Date().toISOString(),
    };

    localStorage.setItem(
      "dreamDestinationSavedTrips",
      JSON.stringify([...existingTrips, newTrip])
    );

    localStorage.setItem(
      "dreamDestinationTripDetails",
      JSON.stringify(trip)
    );

    setSaved(true);
  };

  const editItinerary = () => {
    navigate("/edit-itinerary", {
      state: { trip },
    });
  };

  const activityIcon = (type) => {
    const icons = {
      Stay: "🏨",
      Sightseeing: "📍",
      Food: "🍽️",
      Adventure: "🏄",
      Shopping: "🛍️",
      Transport: "🚗",
    };

    return icons[type] || "✨";
  };

  const budgetItems = [
    { name: "Accommodation", amount: budget * 0.35, icon: "🏨" },
    { name: "Food & Dining", amount: budget * 0.20, icon: "🍽️" },
    { name: "Transport", amount: budget * 0.20, icon: "🚗" },
    { name: "Activities", amount: budget * 0.15, icon: "🎯" },
    { name: "Other Expenses", amount: budget * 0.10, icon: "🛍️" },
  ];

  return (
    <div className="trip-results-page">
      <div className="trip-results-container">

        <div className="results-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/ai-trip-planner">AI Trip Planner</Link>
          <span>/</span>
          <strong>Trip Results</strong>
        </div>

        <section className="results-hero">
          <div className="results-hero-content">
            <span className="results-eyebrow">
              ✨ YOUR TRAVEL PLAN IS READY
            </span>

            <h1>
              Your Dream Trip to <span>{destination}</span>
            </h1>

            <p>
              Explore your personalized travel plan and customize
              your journey to make unforgettable memories.
            </p>

            <div className="results-hero-buttons">
              <button onClick={editItinerary} className="results-primary-btn">
                ✎ Edit Itinerary
              </button>

              <button onClick={saveTrip} className="results-outline-btn">
                ♡ Save Trip
              </button>
            </div>

            {saved && (
              <p className="results-saved-message">
                ✓ Trip saved in this browser!
              </p>
            )}
          </div>

          <div className="results-hero-image">
            <span>✈️</span>
            <strong>{destination}</strong>
            <small>Your next adventure awaits</small>
          </div>
        </section>

        <section className="results-overview">
          <div className="results-section-heading">
            <span>YOUR JOURNEY</span>
            <h2>Trip Overview</h2>
            <p>Here is a quick summary of your travel preferences.</p>
          </div>

          <div className="results-overview-grid">
            <div className="results-overview-card">
              <span>📍</span>
              <div>
                <small>Destination</small>
                <strong>{destination}</strong>
              </div>
            </div>

            <div className="results-overview-card">
              <span>📅</span>
              <div>
                <small>Travel Dates</small>
                <strong>
                  {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                </strong>
              </div>
            </div>

            <div className="results-overview-card">
              <span>👥</span>
              <div>
                <small>Travelers</small>
                <strong>{travelers} People</strong>
              </div>
            </div>

            <div className="results-overview-card">
              <span>💰</span>
              <div>
                <small>Estimated Budget</small>
                <strong>₹{budget.toLocaleString("en-IN")}</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="results-preferences">
          <div className="results-section-heading">
            <span>YOUR CHOICES</span>
            <h2>Travel Preferences</h2>
          </div>

          <div className="results-preference-card">
            <div>
              <small>Travel Style</small>
              <strong>{trip.travelStyle || "Not selected"}</strong>
            </div>

            <div>
              <small>Transport</small>
              <strong>{trip.transport || "Not selected"}</strong>
            </div>

            <div>
              <small>Interests</small>
              <div className="results-interest-tags">
                {interests.length > 0
                  ? interests.map((interest, index) => (
                      <span key={index}>{interest}</span>
                    ))
                  : <span>Not selected</span>}
              </div>
            </div>
          </div>
        </section>

        <section className="results-itinerary">
          <div className="results-section-heading">
            <span>EXPLORE YOUR DAYS</span>
            <h2>Your Travel Itinerary</h2>
            <p>
              A sample day-wise schedule for your {destination} journey.
              You can customize activities anytime.
            </p>
          </div>

          <div className="results-days-list">
            {demoDays.map((day) => (
              <div className="results-day-card" key={day.id}>
                <div className="results-day-heading">
                  <div className="results-day-number">
                    {String(day.id).padStart(2, "0")}
                  </div>

                  <div>
                    <small>DAY {day.id}</small>
                    <h3>{day.title}</h3>
                  </div>

                  <span>{day.activities.length} Activities</span>
                </div>

                <div className="results-activities">
                  {day.activities.map((activity, index) => (
                    <div className="results-activity" key={index}>
                      <div className="results-activity-icon">
                        {activityIcon(activity.type)}
                      </div>

                      <div className="results-activity-info">
                        <span>{activity.time}</span>
                        <h4>{activity.title}</h4>
                        <p>📍 {activity.location}</p>
                      </div>

                      <div className="results-activity-duration">
                        {activity.duration}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <button
            className="results-edit-wide-btn"
            onClick={editItinerary}
          >
            ✎ Customize Your Complete Itinerary
          </button>
        </section>

        <section className="results-budget">
          <div className="results-section-heading">
            <span>SMART BUDGET PLANNING</span>
            <h2>Estimated Budget Breakdown</h2>
            <p>Illustrative allocation based on your selected budget.</p>
          </div>

          <div className="results-budget-card">
            <div className="results-budget-total">
              <span>Total Estimated Budget</span>
              <h3>₹{budget.toLocaleString("en-IN")}</h3>
              <p>For {travelers} travelers</p>
            </div>

            <div className="results-budget-list">
              {budgetItems.map((item) => (
                <div className="results-budget-item" key={item.name}>
                  <span className="results-budget-icon">{item.icon}</span>
                  <div className="results-budget-info">
                    <strong>{item.name}</strong>
                    <div className="results-budget-bar">
                      <span
                        style={{
                          width: `${(item.amount / budget) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                  <strong>
                    ₹{Math.round(item.amount).toLocaleString("en-IN")}
                  </strong>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="results-bottom-cta">
          <span>YOUR JOURNEY STARTS HERE</span>
          <h2>Ready to Make Memories?</h2>
          <p>
            Customize your itinerary and keep your travel plans organized.
          </p>

          <div>
            <button onClick={editItinerary}>
              Edit My Itinerary →
            </button>

            <Link to="/saved-itineraries">
              View Saved Itineraries
            </Link>
          </div>
        </section>

        <div className="results-footer-navigation">
          <Link to="/ai-trip-planner">← Back to AI Trip Planner</Link>
          <Link to="/">Back to Home</Link>
        </div>

      </div>
    </div>
  );
}
