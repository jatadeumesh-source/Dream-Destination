
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./MyEnquiries.css";

const initialEnquiries = [
  {
    id: "DD-ENQ-2026-001",
    destination: "Goa",
    package: "Luxury Beach Escape",
    date: "04 December 2026",
    travelDate: "18 December 2026",
    travelers: 2,
    budget: "₹20,000 – ₹30,000",
    status: "Responded",
    message: "I would like to know more about luxury beach resorts and sightseeing.",
    response: "Our travel team has prepared suitable Goa package options for your dates."
  },
  {
    id: "DD-ENQ-2026-002",
    destination: "Manali",
    package: "Himalayan Adventure",
    date: "03 December 2026",
    travelDate: "25 December 2026",
    travelers: 3,
    budget: "₹30,000 – ₹40,000",
    status: "In Progress",
    message: "Please suggest a family-friendly Manali package with snow activities.",
    response: ""
  },
  {
    id: "DD-ENQ-2026-003",
    destination: "Kerala",
    package: "Backwater Experience",
    date: "28 November 2026",
    travelDate: "15 January 2027",
    travelers: 2,
    budget: "₹25,000 – ₹35,000",
    status: "New",
    message: "Looking for a peaceful Kerala trip with a houseboat experience.",
    response: ""
  },
  {
    id: "DD-ENQ-2026-004",
    destination: "Jaipur",
    package: "Royal Heritage Tour",
    date: "15 November 2026",
    travelDate: "20 November 2026",
    travelers: 2,
    budget: "₹15,000 – ₹25,000",
    status: "Closed",
    message: "Need details about Jaipur sightseeing and hotel options.",
    response: "Your enquiry has been completed. Thank you for contacting us."
  },
  {
    id: "DD-ENQ-2026-005",
    destination: "Ladakh",
    package: "Mountain Expedition",
    date: "02 December 2026",
    travelDate: "10 June 2027",
    travelers: 4,
    budget: "₹40,000 – ₹55,000",
    status: "New",
    message: "Please share the itinerary and approximate cost for a group trip.",
    response: ""
  }
];

const statusClass = (status) =>
  status.toLowerCase().replaceAll(" ", "-");

export default function MyEnquiries() {
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    destination: "",
    travelDate: "",
    travelers: "2",
    budget: "",
    message: ""
  });

  const filters = ["All", "New", "In Progress", "Responded", "Closed"];

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((item) => {
      const matchesFilter =
        activeFilter === "All" || item.status === activeFilter;

      const query = search.toLowerCase();

      const matchesSearch =
        item.id.toLowerCase().includes(query) ||
        item.destination.toLowerCase().includes(query) ||
        item.package.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [enquiries, activeFilter, search]);

  const stats = {
    total: enquiries.length,
    new: enquiries.filter((e) => e.status === "New").length,
    progress: enquiries.filter((e) => e.status === "In Progress").length,
    responded: enquiries.filter((e) => e.status === "Responded").length
  };

  const submitEnquiry = (e) => {
    e.preventDefault();

    const newEnquiry = {
      id: `DD-ENQ-2026-${String(enquiries.length + 1).padStart(3, "0")}`,
      destination: form.destination.trim(),
      package: "Custom Travel Enquiry",
      date: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric"
      }),
      travelDate: form.travelDate,
      travelers: Number(form.travelers),
      budget: form.budget || "Not specified",
      status: "New",
      message: form.message.trim(),
      response: ""
    };

    setEnquiries((previous) => [newEnquiry, ...previous]);
    setForm({
      destination: "",
      travelDate: "",
      travelers: "2",
      budget: "",
      message: ""
    });
    setShowForm(false);
    setActiveFilter("All");
    setSearch("");
  };

  return (
    <div className="my-enquiries-page">

      <div className="enquiry-hero">
        <div className="enquiry-hero-content">
          <span className="enquiry-eyebrow">YOUR TRAVEL CONVERSATIONS</span>
          <h1>My Enquiries</h1>
          <p>
            Track your travel requests, check responses and plan your next
            unforgettable journey with us.
          </p>
          <button
            className="new-enquiry-btn"
            onClick={() => setShowForm(true)}
          >
            + Submit New Enquiry
          </button>
        </div>

        <div className="enquiry-hero-decoration">
          <span>✈</span>
          <small>YOUR NEXT JOURNEY STARTS HERE</small>
        </div>
      </div>

      <div className="enquiry-stats-grid">
        <div className="enquiry-stat-card">
          <span className="enquiry-stat-icon">▤</span>
          <div>
            <strong>{stats.total.toString().padStart(2, "0")}</strong>
            <p>Total Enquiries</p>
          </div>
        </div>

        <div className="enquiry-stat-card">
          <span className="enquiry-stat-icon new-icon">✦</span>
          <div>
            <strong>{stats.new.toString().padStart(2, "0")}</strong>
            <p>New Enquiries</p>
          </div>
        </div>

        <div className="enquiry-stat-card">
          <span className="enquiry-stat-icon progress-icon">◷</span>
          <div>
            <strong>{stats.progress.toString().padStart(2, "0")}</strong>
            <p>In Progress</p>
          </div>
        </div>

        <div className="enquiry-stat-card">
          <span className="enquiry-stat-icon responded-icon">✓</span>
          <div>
            <strong>{stats.responded.toString().padStart(2, "0")}</strong>
            <p>Responded</p>
          </div>
        </div>
      </div>

      <section className="enquiry-content-section">
        <div className="enquiry-section-heading">
          <div>
            <span className="enquiry-eyebrow">REQUEST HISTORY</span>
            <h2>Your Travel Enquiries</h2>
            <p>View and manage all your submitted travel requests.</p>
          </div>
          <span className="enquiry-count">
            {filteredEnquiries.length} Results
          </span>
        </div>

        <div className="enquiry-toolbar">
          <div className="enquiry-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search by destination or enquiry ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <button
            className="enquiry-refresh-btn"
            onClick={() => {
              setSearch("");
              setActiveFilter("All");
            }}
          >
            ↻ Reset Filters
          </button>
        </div>

        <div className="enquiry-filter-tabs">
          {filters.map((filter) => (
            <button
              key={filter}
              className={activeFilter === filter ? "active" : ""}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
              {filter === "All" && (
                <span>{enquiries.length}</span>
              )}
            </button>
          ))}
        </div>

        <div className="enquiry-list">
          {filteredEnquiries.length > 0 ? (
            filteredEnquiries.map((item) => (
              <article className="enquiry-card" key={item.id}>
                <div className="enquiry-card-main">
                  <div className="enquiry-destination-icon">
                    {item.destination.slice(0, 1)}
                  </div>

                  <div className="enquiry-card-info">
                    <div className="enquiry-card-title">
                      <h3>{item.destination}</h3>
                      <span className={`enquiry-status ${statusClass(item.status)}`}>
                        {item.status}
                      </span>
                    </div>

                    <p>{item.package}</p>

                    <div className="enquiry-card-meta">
                      <span>♧ {item.id}</span>
                      <span>▦ Submitted: {item.date}</span>
                      <span>♙ {item.travelers} Travellers</span>
                    </div>
                  </div>
                </div>

                <div className="enquiry-card-bottom">
                  <div>
                    <span>PLANNED TRAVEL DATE</span>
                    <strong>{item.travelDate}</strong>
                  </div>
                  <div>
                    <span>ESTIMATED BUDGET</span>
                    <strong>{item.budget}</strong>
                  </div>

                  <button
                    className="view-enquiry-btn"
                    onClick={() => setSelected(item)}
                  >
                    View Details →
                  </button>
                </div>

                {item.response && (
                  <div className="enquiry-response-preview">
                    <span>✦ Team Response</span>
                    <p>{item.response}</p>
                  </div>
                )}
              </article>
            ))
          ) : (
            <div className="enquiry-empty-state">
              <span>⌕</span>
              <h3>No Enquiries Found</h3>
              <p>Try another search or submit a new travel enquiry.</p>
              <button onClick={() => setShowForm(true)}>
                + Create Enquiry
              </button>
            </div>
          )}
        </div>
      </section>

      <div className="enquiry-bottom-banner">
        <div>
          <span>✧ DREAM DESTINATION</span>
          <h2>Have another destination in mind?</h2>
          <p>Tell us about your dream trip and our team will help you plan it.</p>
        </div>
        <Link to="/travel-enquiry">Explore Travel Enquiry →</Link>
      </div>

      {showForm && (
        <div className="enquiry-modal-overlay" onClick={() => setShowForm(false)}>
          <div
            className="enquiry-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="enquiry-modal-header">
              <div>
                <span className="enquiry-eyebrow">START PLANNING</span>
                <h2>Submit New Enquiry</h2>
              </div>
              <button onClick={() => setShowForm(false)}>×</button>
            </div>

            <form onSubmit={submitEnquiry}>
              <label>
                Destination *
                <input
                  required
                  value={form.destination}
                  onChange={(e) =>
                    setForm({ ...form, destination: e.target.value })
                  }
                  placeholder="e.g. Goa, Manali, Kerala"
                />
              </label>

              <div className="enquiry-form-row">
                <label>
                  Travel Date *
                  <input
                    required
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={form.travelDate}
                    onChange={(e) =>
                      setForm({ ...form, travelDate: e.target.value })
                    }
                  />
                </label>

                <label>
                  Travellers *
                  <select
                    value={form.travelers}
                    onChange={(e) =>
                      setForm({ ...form, travelers: e.target.value })
                    }
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => (
                      <option key={number} value={number}>
                        {number} Traveller{number > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label>
                Estimated Budget
                <select
                  value={form.budget}
                  onChange={(e) =>
                    setForm({ ...form, budget: e.target.value })
                  }
                >
                  <option value="">Select your budget</option>
                  <option>Below ₹15,000</option>
                  <option>₹15,000 – ₹25,000</option>
                  <option>₹25,000 – ₹40,000</option>
                  <option>₹40,000 – ₹60,000</option>
                  <option>Above ₹60,000</option>
                </select>
              </label>

              <label>
                Tell us about your trip *
                <textarea
                  required
                  minLength={10}
                  rows={4}
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  placeholder="Describe your travel preferences, activities and requirements..."
                />
              </label>

              <div className="enquiry-form-actions">
                <button
                  type="button"
                  className="enquiry-cancel-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="enquiry-submit-btn">
                  Submit Enquiry →
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selected && (
        <div className="enquiry-modal-overlay" onClick={() => setSelected(null)}>
          <div
            className="enquiry-modal enquiry-detail-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="enquiry-modal-header">
              <div>
                <span className="enquiry-eyebrow">ENQUIRY INFORMATION</span>
                <h2>{selected.destination}</h2>
              </div>
              <button onClick={() => setSelected(null)}>×</button>
            </div>

            <div className="enquiry-detail-id">
              <span>ENQUIRY REFERENCE</span>
              <strong>{selected.id}</strong>
              <span className={`enquiry-status ${statusClass(selected.status)}`}>
                {selected.status}
              </span>
            </div>

            <div className="enquiry-detail-grid">
              <div>
                <span>Package</span>
                <strong>{selected.package}</strong>
              </div>
              <div>
                <span>Submitted On</span>
                <strong>{selected.date}</strong>
              </div>
              <div>
                <span>Travel Date</span>
                <strong>{selected.travelDate}</strong>
              </div>
              <div>
                <span>Travellers</span>
                <strong>{selected.travelers}</strong>
              </div>
              <div>
                <span>Estimated Budget</span>
                <strong>{selected.budget}</strong>
              </div>
            </div>

            <div className="enquiry-message-box">
              <span>YOUR MESSAGE</span>
              <p>{selected.message}</p>
            </div>

            <div className="enquiry-message-box team-response">
              <span>TEAM RESPONSE</span>
              <p>
                {selected.response ||
                  "Our travel team has not responded yet. Please check again later."}
              </p>
            </div>

            <button
              className="enquiry-submit-btn detail-close-btn"
              onClick={() => setSelected(null)}
            >
              Close Details
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
