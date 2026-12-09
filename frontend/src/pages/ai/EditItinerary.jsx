
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./EditItinerary.css";

const initialDays = [
  {
    id: 1,
    title: "Arrival & Local Exploration",
    date: "Day 1",
    activities: [
      {
        id: 101,
        time: "09:00",
        title: "Hotel Check-in",
        location: "Goa Hotel",
        type: "Stay",
        duration: "1 hour",
      },
      {
        id: 102,
        time: "11:00",
        title: "Explore Calangute Beach",
        location: "Calangute, Goa",
        type: "Sightseeing",
        duration: "2 hours",
      },
      {
        id: 103,
        time: "14:00",
        title: "Lunch at Beach Restaurant",
        location: "Baga, Goa",
        type: "Food",
        duration: "1 hour",
      },
    ],
  },
  {
    id: 2,
    title: "Beaches & Adventure",
    date: "Day 2",
    activities: [
      {
        id: 201,
        time: "08:00",
        title: "Visit Baga Beach",
        location: "Baga, Goa",
        type: "Sightseeing",
        duration: "2 hours",
      },
      {
        id: 202,
        time: "12:00",
        title: "Water Sports Adventure",
        location: "Baga Beach",
        type: "Adventure",
        duration: "2 hours",
      },
    ],
  },
  {
    id: 3,
    title: "Culture & Departure",
    date: "Day 3",
    activities: [
      {
        id: 301,
        time: "09:00",
        title: "Visit Fort Aguada",
        location: "Candolim, Goa",
        type: "Sightseeing",
        duration: "2 hours",
      },
      {
        id: 302,
        time: "13:00",
        title: "Shopping & Departure",
        location: "Panaji, Goa",
        type: "Shopping",
        duration: "2 hours",
      },
    ],
  },
];

const emptyActivity = {
  time: "",
  title: "",
  location: "",
  type: "Sightseeing",
  duration: "",
};

const readStorage = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const formatTime = (time) => {
  if (!time) return "";

  if (time.includes("AM") || time.includes("PM")) {
    const [hourPart, period] = time.split(" ");
    let [hour, minute] = hourPart.split(":").map(Number);

    if (period === "PM" && hour !== 12) hour += 12;
    if (period === "AM" && hour === 12) hour = 0;

    return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  }

  return time;
};

const displayTime = (time) => {
  if (!time) return "";

  const [hourString, minute] = time.split(":");
  const hour = Number(hourString);
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;

  return `${String(displayHour).padStart(2, "0")}:${minute} ${period}`;
};

export default function EditItinerary() {
  const location = useLocation();

  const [tripDetails] = useState(() => {
    const incomingTrip = location.state?.trip;

    if (incomingTrip) {
      localStorage.setItem(
        "dreamDestinationTripDetails",
        JSON.stringify(incomingTrip)
      );
      return incomingTrip;
    }

    return readStorage("dreamDestinationTripDetails", {});
  });

  const [days, setDays] = useState(() => {
    const savedDays = readStorage("dreamDestinationItinerary", null);

    return Array.isArray(savedDays) && savedDays.length > 0
      ? savedDays
      : initialDays;
  });

  const [activeDay, setActiveDay] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [form, setForm] = useState(emptyActivity);
  const [saved, setSaved] = useState(false);

  const selectedDay =
    days.find((day) => day.id === activeDay) || days[0];

  const totalActivities = days.reduce(
    (total, day) => total + day.activities.length,
    0
  );

  const openAddModal = () => {
    setEditingActivity(null);
    setForm(emptyActivity);
    setShowModal(true);
  };

  const openEditModal = (activity) => {
    setEditingActivity(activity.id);

    setForm({
      time: formatTime(activity.time),
      title: activity.title,
      location: activity.location,
      type: activity.type,
      duration: activity.duration || "",
    });

    setShowModal(true);
  };

  const handleSaveActivity = (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.time || !form.location.trim()) {
      return;
    }

    setDays((previousDays) =>
      previousDays.map((day) => {
        if (day.id !== selectedDay.id) return day;

        if (editingActivity) {
          return {
            ...day,
            activities: day.activities.map((activity) =>
              activity.id === editingActivity
                ? { ...activity, ...form }
                : activity
            ),
          };
        }

        return {
          ...day,
          activities: [
            ...day.activities,
            { ...form, id: Date.now() },
          ],
        };
      })
    );

    setShowModal(false);
    setForm(emptyActivity);
    setSaved(false);
  };

  const deleteActivity = (activityId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this activity?"
    );

    if (!confirmed) return;

    setDays((previousDays) =>
      previousDays.map((day) =>
        day.id === selectedDay.id
          ? {
              ...day,
              activities: day.activities.filter(
                (activity) => activity.id !== activityId
              ),
            }
          : day
      )
    );

    setSaved(false);
  };

  const saveItinerary = () => {
    localStorage.setItem(
      "dreamDestinationItinerary",
      JSON.stringify(days)
    );

    localStorage.setItem(
      "dreamDestinationTripDetails",
      JSON.stringify(tripDetails)
    );

    setSaved(true);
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

  if (!selectedDay) {
    return (
      <div className="edit-itinerary-page">
        <div className="edit-itinerary-container">
          <h2>No itinerary available</h2>
          <Link to="/ai-trip-planner">Create a trip plan</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="edit-itinerary-page">
      <div className="edit-itinerary-container">
        <div className="edit-itinerary-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/ai-trip-planner">AI Trip Planner</Link>
          <span>/</span>
          <strong>Edit Itinerary</strong>
        </div>

        <div className="edit-itinerary-heading">
          <div>
            <span className="edit-itinerary-eyebrow">
              PERSONALIZE YOUR JOURNEY
            </span>
            <h1>
              Edit Your <span>Itinerary</span>
            </h1>
            <p>
              Customize every day of your trip and create your perfect
              travel experience.
            </p>
          </div>

          <button
            className="itinerary-save-btn"
            onClick={saveItinerary}
          >
            ✓ Save Itinerary
          </button>
        </div>

        {saved && (
          <div className="itinerary-success-message">
            ✓ Your itinerary has been saved in this browser.
          </div>
        )}

        <section className="itinerary-trip-card">
          <div className="itinerary-trip-image">🏖️</div>

          <div className="itinerary-trip-info">
            <span>YOUR CURRENT TRIP</span>
            <h2>
              {tripDetails.destination
                ? `Beautiful ${tripDetails.destination} Getaway`
                : "Beautiful Goa Getaway"}
            </h2>
            <p>
              📍 {tripDetails.destination || "Goa"}, India
            </p>

            {tripDetails.startDate && (
              <p>
                📅 {tripDetails.startDate} – {tripDetails.endDate}
              </p>
            )}

            {tripDetails.budget && (
              <p>
                💰 Budget: ₹
                {Number(tripDetails.budget).toLocaleString("en-IN")}
              </p>
            )}
          </div>

          <div className="itinerary-trip-stats">
            <div>
              <strong>{days.length}</strong>
              <span>Days</span>
            </div>

            <div>
              <strong>{totalActivities}</strong>
              <span>Activities</span>
            </div>

            <div>
              <strong>{tripDetails.travelers || 3}</strong>
              <span>Travelers</span>
            </div>
          </div>
        </section>

        <div className="itinerary-workspace">
          <aside className="itinerary-day-sidebar">
            <div className="itinerary-day-sidebar-heading">
              <h3>Trip Schedule</h3>
              <span>{days.length} Days</span>
            </div>

            <div className="itinerary-day-list">
              {days.map((day) => (
                <button
                  key={day.id}
                  className={`itinerary-day-button ${
                    activeDay === day.id ? "active" : ""
                  }`}
                  onClick={() => setActiveDay(day.id)}
                >
                  <div className="itinerary-day-number">
                    {String(day.id).padStart(2, "0")}
                  </div>

                  <div>
                    <strong>{day.date}</strong>
                    <span>{day.activities.length} Activities</span>
                  </div>

                  <span className="itinerary-day-arrow">›</span>
                </button>
              ))}
            </div>

            <div className="itinerary-sidebar-tip">
              <span>💡</span>
              <strong>Travel Tip</strong>
              <p>
                Keep enough free time between activities to enjoy your
                destination.
              </p>
            </div>
          </aside>

          <section className="itinerary-activities-section">
            <div className="itinerary-activities-header">
              <div>
                <span className="itinerary-selected-day">
                  {selectedDay.date}
                </span>
                <h2>{selectedDay.title}</h2>
                <p>Manage your activities for this day.</p>
              </div>

              <button
                className="itinerary-add-btn"
                onClick={openAddModal}
              >
                + Add Activity
              </button>
            </div>

            <div className="itinerary-timeline">
              {selectedDay.activities.length > 0 ? (
                selectedDay.activities.map((activity) => (
                  <div
                    className="itinerary-activity-row"
                    key={activity.id}
                  >
                    <div className="itinerary-timeline-left">
                      <span className="itinerary-activity-time">
                        {displayTime(activity.time)}
                      </span>

                      <div className="itinerary-timeline-line">
                        <span>{activityIcon(activity.type)}</span>
                      </div>
                    </div>

                    <div className="itinerary-activity-card">
                      <div className="itinerary-activity-details">
                        <span className="itinerary-activity-type">
                          {activity.type}
                        </span>
                        <h3>{activity.title}</h3>
                        <p>📍 {activity.location}</p>
                        <span className="itinerary-duration">
                          ◷ {activity.duration || "Flexible duration"}
                        </span>
                      </div>

                      <div className="itinerary-activity-actions">
                        <button
                          onClick={() => openEditModal(activity)}
                          title="Edit activity"
                          aria-label="Edit activity"
                        >
                          ✎
                        </button>

                        <button
                          onClick={() => deleteActivity(activity.id)}
                          title="Delete activity"
                          aria-label="Delete activity"
                        >
                          🗑
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="itinerary-empty-state">
                  <span>🗓️</span>
                  <h3>No activities planned yet</h3>
                  <p>Add your first activity to this day.</p>
                  <button onClick={openAddModal}>
                    + Add Activity
                  </button>
                </div>
              )}
            </div>

            <button
              className="itinerary-bottom-add"
              onClick={openAddModal}
            >
              + Add another activity to {selectedDay.date}
            </button>
          </section>
        </div>

        <div className="itinerary-bottom-navigation">
          <Link to="/ai-trip-planner">
            ← Back to Trip Planner
          </Link>
          <button onClick={saveItinerary}>
            Save Changes ✓
          </button>
        </div>
      </div>

      {showModal && (
        <div
          className="itinerary-modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="itinerary-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="itinerary-modal-header">
              <div>
                <span>TRIP CUSTOMIZATION</span>
                <h2>
                  {editingActivity
                    ? "Edit Activity"
                    : "Add New Activity"}
                </h2>
              </div>

              <button onClick={() => setShowModal(false)}>
                ×
              </button>
            </div>

            <form onSubmit={handleSaveActivity}>
              <label>Activity Name *</label>
              <input
                type="text"
                placeholder="e.g. Visit Dudhsagar Falls"
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
                required
              />

              <label>Location *</label>
              <input
                type="text"
                placeholder="Enter activity location"
                value={form.location}
                onChange={(e) =>
                  setForm({ ...form, location: e.target.value })
                }
                required
              />

              <div className="itinerary-form-row">
                <div>
                  <label>Time *</label>
                  <input
                    type="time"
                    value={form.time}
                    onChange={(e) =>
                      setForm({ ...form, time: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label>Duration</label>
                  <input
                    type="text"
                    placeholder="e.g. 2 hours"
                    value={form.duration}
                    onChange={(e) =>
                      setForm({ ...form, duration: e.target.value })
                    }
                  />
                </div>
              </div>

              <label>Activity Category</label>
              <select
                value={form.type}
                onChange={(e) =>
                  setForm({ ...form, type: e.target.value })
                }
              >
                <option value="Sightseeing">Sightseeing</option>
                <option value="Adventure">Adventure</option>
                <option value="Food">Food</option>
                <option value="Stay">Stay</option>
                <option value="Shopping">Shopping</option>
                <option value="Transport">Transport</option>
              </select>

              <div className="itinerary-modal-actions">
                <button
                  type="button"
                  className="itinerary-cancel-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="itinerary-submit-btn"
                >
                  {editingActivity
                    ? "Update Activity"
                    : "Add Activity"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
