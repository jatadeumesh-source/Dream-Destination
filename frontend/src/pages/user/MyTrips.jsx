
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./MyTrips.css";

const initialTrips = [
  {
    id: "DD-2026-001",
    destination: "Goa",
    location: "Goa, India",
    image:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=900",
    startDate: "2026-12-18",
    endDate: "2026-12-22",
    duration: "5 Days / 4 Nights",
    travellers: 2,
    package: "Goa Beach Paradise",
    amount: 24999,
    status: "Upcoming",
    type: "Beach Holiday",
  },
  {
    id: "DD-2026-002",
    destination: "Manali",
    location: "Himachal Pradesh, India",
    image:
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900",
    startDate: "2026-12-28",
    endDate: "2027-01-03",
    duration: "7 Days / 6 Nights",
    travellers: 4,
    package: "Himalayan Snow Escape",
    amount: 45999,
    status: "Upcoming",
    type: "Adventure",
  },
  {
    id: "DD-2026-003",
    destination: "Jaipur",
    location: "Rajasthan, India",
    image:
      "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=900",
    startDate: "2026-11-10",
    endDate: "2026-11-13",
    duration: "4 Days / 3 Nights",
    travellers: 2,
    package: "Royal Rajasthan Tour",
    amount: 18999,
    status: "Completed",
    type: "Cultural",
  },
  {
    id: "DD-2026-004",
    destination: "Kerala",
    location: "Kerala, India",
    image:
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=900",
    startDate: "2026-10-15",
    endDate: "2026-10-20",
    duration: "6 Days / 5 Nights",
    travellers: 3,
    package: "Kerala Backwater Retreat",
    amount: 32999,
    status: "Completed",
    type: "Nature",
  },
  {
    id: "DD-2026-005",
    destination: "Ladakh",
    location: "Ladakh, India",
    image:
      "https://images.unsplash.com/photo-1566837497312-7be4f6c5c5a5?w=900",
    startDate: "2026-09-05",
    endDate: "2026-09-11",
    duration: "7 Days / 6 Nights",
    travellers: 2,
    package: "Ladakh Adventure Expedition",
    amount: 38999,
    status: "Cancelled",
    type: "Adventure",
  },
  {
    id: "DD-2026-006",
    destination: "Udaipur",
    location: "Rajasthan, India",
    image:
      "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?w=900",
    startDate: "2026-12-05",
    endDate: "2026-12-08",
    duration: "4 Days / 3 Nights",
    travellers: 2,
    package: "Udaipur Luxury Escape",
    amount: 27999,
    status: "Ongoing",
    type: "Luxury",
  },
];

const filters = ["All Trips", "Upcoming", "Ongoing", "Completed", "Cancelled"];

const formatDate = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);

export default function MyTrips() {
  const [trips, setTrips] = useState(initialTrips);
  const [activeFilter, setActiveFilter] = useState("All Trips");
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  const counts = useMemo(() => {
    return {
      all: trips.length,
      upcoming: trips.filter((trip) => trip.status === "Upcoming").length,
      ongoing: trips.filter((trip) => trip.status === "Ongoing").length,
      completed: trips.filter((trip) => trip.status === "Completed").length,
      cancelled: trips.filter((trip) => trip.status === "Cancelled").length,
    };
  }, [trips]);

  const filteredTrips = useMemo(() => {
    let result = [...trips];

    if (activeFilter !== "All Trips") {
      result = result.filter((trip) => trip.status === activeFilter);
    }

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter(
        (trip) =>
          trip.destination.toLowerCase().includes(query) ||
          trip.location.toLowerCase().includes(query) ||
          trip.id.toLowerCase().includes(query) ||
          trip.package.toLowerCase().includes(query)
      );
    }

    result.sort((a, b) => {
      const dateA = new Date(a.startDate).getTime();
      const dateB = new Date(b.startDate).getTime();

      return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
    });

    return result;
  }, [trips, activeFilter, search, sortOrder]);

  const handleCancelTrip = (tripId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this demo trip?"
    );

    if (!confirmed) return;

    setTrips((currentTrips) =>
      currentTrips.map((trip) =>
        trip.id === tripId ? { ...trip, status: "Cancelled" } : trip
      )
    );
  };

  const getStatusClass = (status) => status.toLowerCase();

  return (
    <div className="my-trips-page">
      <div className="my-trips-container">
        <section className="trips-welcome">
          <div className="trips-welcome-content">
            <span className="trips-eyebrow">YOUR TRAVEL JOURNEY</span>
            <h1>My Trips</h1>
            <p>
              Every journey tells a story. Explore your travel plans, manage
              upcoming adventures and revisit your favourite memories.
            </p>

            <Link to="/destinations" className="trips-explore-btn">
              Explore Destinations <span>↗</span>
            </Link>
          </div>

          <div className="trips-welcome-decoration">
            <div className="trips-decoration-circle">✈</div>
            <span>Adventure awaits</span>
          </div>
        </section>

        <section className="trips-stat-grid">
          <div className="trip-stat-card">
            <div className="trip-stat-icon total-icon">✈</div>
            <div>
              <span>Total Trips</span>
              <h2>{counts.all.toString().padStart(2, "0")}</h2>
              <small>All your journeys</small>
            </div>
          </div>

          <div className="trip-stat-card">
            <div className="trip-stat-icon upcoming-icon">◷</div>
            <div>
              <span>Upcoming</span>
              <h2>{counts.upcoming.toString().padStart(2, "0")}</h2>
              <small>Adventures ahead</small>
            </div>
          </div>

          <div className="trip-stat-card">
            <div className="trip-stat-icon ongoing-icon">➤</div>
            <div>
              <span>Ongoing</span>
              <h2>{counts.ongoing.toString().padStart(2, "0")}</h2>
              <small>Currently travelling</small>
            </div>
          </div>

          <div className="trip-stat-card">
            <div className="trip-stat-icon completed-icon">✓</div>
            <div>
              <span>Completed</span>
              <h2>{counts.completed.toString().padStart(2, "0")}</h2>
              <small>Memories collected</small>
            </div>
          </div>
        </section>

        <section className="trips-main-section">
          <div className="trips-section-heading">
            <div>
              <span className="trips-section-label">TRAVEL MANAGEMENT</span>
              <h2>All Your Journeys</h2>
              <p>Manage and track all your travel bookings in one place.</p>
            </div>

            <Link to="/destinations" className="trips-plan-btn">
              + Plan New Trip
            </Link>
          </div>

          <div className="trips-toolbar">
            <div className="trips-filter-tabs">
              {filters.map((filter) => (
                <button
                  key={filter}
                  className={
                    activeFilter === filter ? "trip-filter active" : "trip-filter"
                  }
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}
                  {filter === "All Trips" && <span>{counts.all}</span>}
                  {filter === "Upcoming" && <span>{counts.upcoming}</span>}
                  {filter === "Ongoing" && <span>{counts.ongoing}</span>}
                  {filter === "Completed" && <span>{counts.completed}</span>}
                  {filter === "Cancelled" && <span>{counts.cancelled}</span>}
                </button>
              ))}
            </div>

            <div className="trips-search-sort">
              <div className="trips-search-box">
                <span>⌕</span>
                <input
                  type="text"
                  placeholder="Search destination or booking ID..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                {search && (
                  <button onClick={() => setSearch("")} aria-label="Clear search">
                    ×
                  </button>
                )}
              </div>

              <select
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                aria-label="Sort trips"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>

          <div className="trips-results-heading">
            <span>
              Showing <strong>{filteredTrips.length}</strong> of{" "}
              <strong>{trips.length}</strong> trips
            </span>
            <span>All amounts in INR</span>
          </div>

          {filteredTrips.length > 0 ? (
            <div className="trips-list">
              {filteredTrips.map((trip) => (
                <article className="trip-card" key={trip.id}>
                  <div className="trip-card-image">
                    <img src={trip.image} alt={trip.destination} />
                    <span className={`trip-status ${getStatusClass(trip.status)}`}>
                      {trip.status}
                    </span>
                  </div>

                  <div className="trip-card-content">
                    <div className="trip-card-top">
                      <div>
                        <span className="trip-category">{trip.type}</span>
                        <h3>{trip.destination}</h3>
                        <p className="trip-location">⌖ {trip.location}</p>
                      </div>

                      <div className="trip-booking-reference">
                        <span>BOOKING ID</span>
                        <strong>{trip.id}</strong>
                      </div>
                    </div>

                    <div className="trip-package-name">
                      <span>PACKAGE</span>
                      <strong>{trip.package}</strong>
                    </div>

                    <div className="trip-details-grid">
                      <div>
                        <span>Travel Dates</span>
                        <strong>
                          {formatDate(trip.startDate)} – {formatDate(trip.endDate)}
                        </strong>
                      </div>

                      <div>
                        <span>Duration</span>
                        <strong>{trip.duration}</strong>
                      </div>

                      <div>
                        <span>Travellers</span>
                        <strong>
                          {trip.travellers}{" "}
                          {trip.travellers === 1 ? "Person" : "People"}
                        </strong>
                      </div>

                      <div>
                        <span>Trip Amount</span>
                        <strong className="trip-amount">
                          {formatPrice(trip.amount)}
                        </strong>
                      </div>
                    </div>

                    <div className="trip-card-footer">
                      <span className="trip-footer-message">
                        {trip.status === "Upcoming" &&
                          "Get ready for your next adventure!"}
                        {trip.status === "Ongoing" &&
                          "Hope you are having a wonderful journey!"}
                        {trip.status === "Completed" &&
                          "A beautiful journey added to your memories."}
                        {trip.status === "Cancelled" &&
                          "This trip has been cancelled."}
                      </span>

                      <div className="trip-card-actions">
                        <Link
                          to={`/user/bookings/${trip.id}`}
                          className="trip-details-btn"
                        >
                          View Details <span>→</span>
                        </Link>

                        {trip.status === "Upcoming" && (
                          <button
                            className="trip-cancel-btn"
                            onClick={() => handleCancelTrip(trip.id)}
                          >
                            Cancel Trip
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="trips-empty-state">
              <div className="trips-empty-icon">✈</div>
              <h3>No trips found</h3>
              <p>
                {search
                  ? "Try another destination or booking ID."
                  : "You don't have any trips in this category yet."}
              </p>
              <button
                className="trips-reset-btn"
                onClick={() => {
                  setSearch("");
                  setActiveFilter("All Trips");
                }}
              >
                Show All Trips
              </button>
            </div>
          )}
        </section>

        <section className="trips-bottom-banner">
          <div className="trips-banner-icon">✦</div>
          <div>
            <h3>Your next unforgettable journey starts here.</h3>
            <p>Discover incredible destinations across India with Dream Destination.</p>
          </div>
          <Link to="/destinations">Explore India <span>→</span></Link>
        </section>
      </div>
    </div>
  );
}
