
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./UserDashboard.css";

const bookingData = [
  {
    id: "DD-2026-1048",
    destination: "Goa",
    package: "Luxury Goa Escape",
    date: "18 Dec 2026",
    amount: 24999,
    status: "Confirmed",
    image:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=500",
  },
  {
    id: "DD-2026-1032",
    destination: "Kerala",
    package: "Kerala Backwater Retreat",
    date: "08 Jan 2027",
    amount: 32999,
    status: "Pending",
    image:
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=500",
  },
  {
    id: "DD-2026-1015",
    destination: "Manali",
    package: "Himalayan Mountain Journey",
    date: "15 Feb 2027",
    amount: 18999,
    status: "Completed",
    image:
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=500",
  },
];

const destinationData = [
  {
    name: "Kashmir",
    subtitle: "Paradise on Earth",
    price: "₹24,999",
    image:
      "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?w=500",
    rating: "4.9",
  },
  {
    name: "Rajasthan",
    subtitle: "Royal Heritage",
    price: "₹18,499",
    image:
      "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=500",
    rating: "4.8",
  },
  {
    name: "Andaman",
    subtitle: "Island Paradise",
    price: "₹32,999",
    image:
      "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=500",
    rating: "4.9",
  },
];

const activities = [
  {
    icon: "✓",
    title: "Booking confirmed",
    description: "Your Goa Escape booking has been confirmed.",
    time: "2 hours ago",
    type: "success",
  },
  {
    icon: "♡",
    title: "Destination saved",
    description: "You added Kashmir to your wishlist.",
    time: "Yesterday",
    type: "wishlist",
  },
  {
    icon: "✉",
    title: "Enquiry submitted",
    description: "Your Kerala travel enquiry was received.",
    time: "2 days ago",
    type: "info",
  },
  {
    icon: "☆",
    title: "Travel review",
    description: "You shared feedback about your last trip.",
    time: "5 days ago",
    type: "review",
  },
];

const quickActions = [
  {
    icon: "✈",
    title: "Explore Destinations",
    description: "Find your next adventure",
    path: "/destinations",
    color: "teal",
  },
  {
    icon: "♡",
    title: "My Wishlist",
    description: "Your saved destinations",
    path: "/user/wishlist",
    color: "rose",
  },
  {
    icon: "▤",
    title: "My Bookings",
    description: "Manage your reservations",
    path: "/user/bookings",
    color: "gold",
  },
  {
    icon: "✧",
    title: "AI Trip Planner",
    description: "Plan a personalised journey",
    path: "/ai-trip-planner",
    color: "purple",
  },
];

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getDaysUntilTrip() {
  const today = new Date();
  const tripDate = new Date("2026-12-18T00:00:00");
  return Math.max(
    0,
    Math.ceil((tripDate - today) / (1000 * 60 * 60 * 24))
  );
}

function SectionHeading({ eyebrow, title, action, to }) {
  return (
    <div className="ud-section-heading">
      <div>
        <span className="ud-eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
      </div>

      {action && (
        <Link to={to} className="ud-section-link">
          {action} <span>↗</span>
        </Link>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, note, trend, color, to }) {
  return (
    <Link to={to} className={`ud-stat-card ${color}`}>
      <div className="ud-stat-top">
        <span className="ud-stat-icon">{icon}</span>
        <span className="ud-stat-trend">{trend}</span>
      </div>

      <div className="ud-stat-value">{value}</div>
      <div className="ud-stat-label">{label}</div>

      <div className="ud-stat-bottom">
        <span>{note}</span>
        <span className="ud-stat-arrow">↗</span>
      </div>
    </Link>
  );
}

function StatusBadge({ status }) {
  return (
    <span className={`ud-status ud-status-${status.toLowerCase()}`}>
      <span />
      {status}
    </span>
  );
}

export default function UserDashboard() {
  const [bookingFilter, setBookingFilter] = useState("All");
  const [showAllActivities, setShowAllActivities] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const userName = "Umesh";

  const filteredBookings = useMemo(() => {
    return bookingData.filter((booking) => {
      const matchesStatus =
        bookingFilter === "All" || booking.status === bookingFilter;

      const matchesSearch =
        booking.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
        booking.id.toLowerCase().includes(searchTerm.toLowerCase());

      return matchesStatus && matchesSearch;
    });
  }, [bookingFilter, searchTerm]);

  const activitiesToShow = showAllActivities
    ? activities
    : activities.slice(0, 3);

  const daysLeft = getDaysUntilTrip();

  return (
    <div className="user-dashboard">

      {/* WELCOME SECTION */}
      <section className="ud-welcome-banner">
        <div className="ud-welcome-content">
          <span className="ud-welcome-label">
            ✦ YOUR JOURNEY STARTS HERE
          </span>

          <h1>
            Welcome back,
            <br />
            <span>{userName}!</span>
          </h1>

          <p>
            Every journey begins with a dream. Let's discover
            extraordinary places and create memories that last forever.
          </p>

          <div className="ud-welcome-actions">
            <Link to="/destinations" className="ud-primary-btn">
              Explore India <span>↗</span>
            </Link>

            <Link to="/ai-trip-planner" className="ud-outline-btn">
              Plan My Trip
            </Link>
          </div>
        </div>

        <div className="ud-welcome-decoration">
          <span className="ud-decoration-circle circle-one" />
          <span className="ud-decoration-circle circle-two" />
          <span className="ud-decoration-star">✦</span>
          <span className="ud-decoration-text">EXPLORE · DREAM · DISCOVER</span>
        </div>
      </section>

      {/* PAGE INTRODUCTION */}
      <section className="ud-intro-row">
        <div>
          <span className="ud-eyebrow">YOUR TRAVEL OVERVIEW</span>
          <h2>Your Travel Dashboard</h2>
          <p>
            Track your bookings, explore saved destinations and
            manage your travel experiences.
          </p>
        </div>

        <div className="ud-date-box">
          <span>◷</span>
          <div>
            <small>TODAY</small>
            <strong>
              {new Date().toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </strong>
          </div>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="ud-stats-grid">
        <StatCard
          icon="✈"
          label="Total Bookings"
          value="03"
          note="All your trips"
          trend="+1 this month"
          color="stat-teal"
          to="/user/bookings"
        />

        <StatCard
          icon="◷"
          label="Upcoming Trips"
          value="02"
          note="Your next adventures"
          trend="Coming soon"
          color="stat-gold"
          to="/user/trips"
        />

        <StatCard
          icon="♡"
          label="Wishlist"
          value="08"
          note="Saved experiences"
          trend="Explore more"
          color="stat-rose"
          to="/user/wishlist"
        />

        <StatCard
          icon="☆"
          label="Reviews Given"
          value="04"
          note="Your travel stories"
          trend="Share feedback"
          color="stat-purple"
          to="/user/reviews"
        />
      </section>

      {/* UPCOMING TRIP */}
      <section className="ud-upcoming-section">
        <SectionHeading
          eyebrow="YOUR NEXT ADVENTURE"
          title="Upcoming Trip"
          action="View All Trips"
          to="/user/trips"
        />

        <div className="ud-upcoming-card">
          <div className="ud-upcoming-image">
            <img
              src="https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1000"
              alt="Goa beach"
            />

            <span className="ud-trip-image-label">
              <span /> BOOKING CONFIRMED
            </span>
          </div>

          <div className="ud-upcoming-details">
            <div className="ud-trip-topline">
              <span className="ud-trip-category">
                BEACH · LUXURY ESCAPE
              </span>
              <span className="ud-trip-booking-id">
                DD-2026-1048
              </span>
            </div>

            <h3>Luxury Goa Escape</h3>

            <p className="ud-trip-location">
              ♧ Goa, India
            </p>

            <div className="ud-trip-info-grid">
              <div>
                <span>TRAVEL DATE</span>
                <strong>18 December 2026</strong>
              </div>

              <div>
                <span>DURATION</span>
                <strong>5 Days / 4 Nights</strong>
              </div>

              <div>
                <span>TRAVELLERS</span>
                <strong>2 Adults</strong>
              </div>

              <div>
                <span>BOOKING VALUE</span>
                <strong>₹24,999</strong>
              </div>
            </div>

            <div className="ud-trip-bottom">
              <div className="ud-countdown">
                <strong>{daysLeft}</strong>
                <span>DAYS TO GO</span>
              </div>

              <Link
                to="/user/booking-details"
                className="ud-dark-btn"
              >
                View Booking <span>↗</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK ACTIONS */}
      <section className="ud-quick-section">
        <SectionHeading
          eyebrow="MAKE YOUR NEXT MOVE"
          title="Quick Actions"
        />

        <div className="ud-quick-grid">
          {quickActions.map((action) => (
            <Link
              to={action.path}
              className="ud-quick-card"
              key={action.title}
            >
              <span className={`ud-quick-icon ${action.color}`}>
                {action.icon}
              </span>

              <div>
                <h3>{action.title}</h3>
                <p>{action.description}</p>
              </div>

              <span className="ud-quick-arrow">↗</span>
            </Link>
          ))}
        </div>
      </section>

      {/* BOOKINGS */}
      <section className="ud-bookings-section">
        <SectionHeading
          eyebrow="YOUR RESERVATIONS"
          title="Recent Bookings"
          action="View All Bookings"
          to="/user/bookings"
        />

        <div className="ud-booking-toolbar">
          <div className="ud-booking-tabs">
            {["All", "Confirmed", "Pending", "Completed"].map((filter) => (
              <button
                key={filter}
                className={bookingFilter === filter ? "selected" : ""}
                onClick={() => setBookingFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          <input
            type="search"
            placeholder="Search booking..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <div className="ud-booking-table-wrap">
          <table className="ud-booking-table">
            <thead>
              <tr>
                <th>DESTINATION</th>
                <th>BOOKING ID</th>
                <th>TRAVEL DATE</th>
                <th>AMOUNT</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredBookings.map((booking) => (
                <tr key={booking.id}>
                  <td>
                    <div className="ud-table-destination">
                      <img src={booking.image} alt={booking.destination} />
                      <div>
                        <strong>{booking.destination}</strong>
                        <span>{booking.package}</span>
                      </div>
                    </div>
                  </td>

                  <td>{booking.id}</td>
                  <td>{booking.date}</td>
                  <td>{formatCurrency(booking.amount)}</td>

                  <td>
                    <StatusBadge status={booking.status} />
                  </td>

                  <td>
                    <Link
                      to="/user/booking-details"
                      className="ud-table-action"
                    >
                      View ↗
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredBookings.length === 0 && (
            <div className="ud-no-bookings">
              <span>⌕</span>
              <h3>No bookings found</h3>
              <p>Try changing your filter or search term.</p>
            </div>
          )}
        </div>
      </section>

      {/* FAVOURITE DESTINATIONS */}
      <section className="ud-destinations-section">
        <SectionHeading
          eyebrow="YOUR TRAVEL INSPIRATION"
          title="Explore Dream Destinations"
          action="Explore All"
          to="/destinations"
        />

        <div className="ud-destination-grid">
          {destinationData.map((destination) => (
            <Link
              to="/destinations"
              className="ud-destination-card"
              key={destination.name}
            >
              <div className="ud-destination-image">
                <img src={destination.image} alt={destination.name} />

                <span className="ud-destination-rating">
                  ★ {destination.rating}
                </span>
              </div>

              <div className="ud-destination-content">
                <div>
                  <h3>{destination.name}</h3>
                  <p>{destination.subtitle}</p>
                </div>

                <div className="ud-destination-price">
                  <small>FROM</small>
                  <strong>{destination.price}</strong>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ACTIVITY AND SIDE PANEL */}
      <section className="ud-bottom-grid">

        <div className="ud-activity-panel">
          <SectionHeading
            eyebrow="YOUR LATEST UPDATES"
            title="Recent Activity"
          />

          <div className="ud-activity-list">
            {activitiesToShow.map((activity, index) => (
              <div className="ud-activity-item" key={index}>
                <div className={`ud-activity-icon ${activity.type}`}>
                  {activity.icon}
                </div>

                <div className="ud-activity-details">
                  <strong>{activity.title}</strong>
                  <p>{activity.description}</p>
                  <span>{activity.time}</span>
                </div>
              </div>
            ))}
          </div>

          <button
            className="ud-show-activities"
            onClick={() => setShowAllActivities(!showAllActivities)}
          >
            {showAllActivities ? "Show Less ↑" : "View All Activities ↓"}
          </button>
        </div>

        <div className="ud-profile-panel">
          <div className="ud-profile-panel-top">
            <span className="ud-eyebrow">YOUR PROFILE</span>
            <span className="ud-profile-completion">75% COMPLETE</span>
          </div>

          <div className="ud-profile-avatar">U</div>

          <h3>{userName} Jatade</h3>
          <p>Travel Explorer</p>

          <div className="ud-profile-progress">
            <span style={{ width: "75%" }} />
          </div>

          <p className="ud-profile-hint">
            Complete your profile to make your travel planning
            experience even better.
          </p>

          <Link to="/user/edit-profile" className="ud-edit-profile-btn">
            Complete Profile ↗
          </Link>
        </div>
      </section>

      {/* AI TRAVEL BANNER */}
      <section className="ud-ai-banner">
        <div>
          <span className="ud-ai-label">✧ SMART TRAVEL EXPERIENCE</span>
          <h2>
            Your next journey,
            <br />
            designed around you.
          </h2>
          <p>
            Discover personalised travel experiences with our
            upcoming AI-powered trip planner.
          </p>
          <Link to="/ai-trip-planner" className="ud-ai-btn">
            Discover AI Trip Planner ↗
          </Link>
        </div>

        <div className="ud-ai-decoration">
          <span>✧</span>
          <strong>AI</strong>
          <small>TRAVEL PLANNER</small>
        </div>
      </section>

      {/* FOOTER MESSAGE */}
      <div className="ud-dashboard-message">
        <span>✦</span>
        <p>
          The world is waiting. Keep exploring, keep dreaming,
          and let every journey tell a beautiful story.
        </p>
      </div>

    </div>
  );
}
