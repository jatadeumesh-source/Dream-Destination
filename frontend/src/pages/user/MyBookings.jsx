
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./MyBookings.css";

const initialBookings = [
  {
    id: "DD-BK-2026-001",
    package: "Goa Beach Paradise",
    destination: "Goa",
    image:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=900",
    bookingDate: "2026-11-25",
    travelDate: "2026-12-18",
    returnDate: "2026-12-22",
    travellers: 2,
    amount: 24999,
    paid: 24999,
    paymentStatus: "Paid",
    status: "Confirmed",
    paymentMethod: "UPI",
  },
  {
    id: "DD-BK-2026-002",
    package: "Himalayan Snow Escape",
    destination: "Manali",
    image:
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=900",
    bookingDate: "2026-11-28",
    travelDate: "2026-12-28",
    returnDate: "2027-01-03",
    travellers: 4,
    amount: 45999,
    paid: 20000,
    paymentStatus: "Partial",
    status: "Confirmed",
    paymentMethod: "Credit Card",
  },
  {
    id: "DD-BK-2026-003",
    package: "Royal Rajasthan Tour",
    destination: "Jaipur",
    image:
      "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=900",
    bookingDate: "2026-10-20",
    travelDate: "2026-11-10",
    returnDate: "2026-11-13",
    travellers: 2,
    amount: 18999,
    paid: 18999,
    paymentStatus: "Paid",
    status: "Completed",
    paymentMethod: "UPI",
  },
  {
    id: "DD-BK-2026-004",
    package: "Kerala Backwater Retreat",
    destination: "Kerala",
    image:
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=900",
    bookingDate: "2026-10-02",
    travelDate: "2026-10-15",
    returnDate: "2026-10-20",
    travellers: 3,
    amount: 32999,
    paid: 0,
    paymentStatus: "Refunded",
    status: "Cancelled",
    paymentMethod: "Net Banking",
  },
  {
    id: "DD-BK-2026-005",
    package: "Ladakh Adventure Expedition",
    destination: "Ladakh",
    image:
      "https://images.unsplash.com/photo-1566837497312-7be4f6c5c5a5?w=900",
    bookingDate: "2026-12-02",
    travelDate: "2027-01-15",
    returnDate: "2027-01-21",
    travellers: 2,
    amount: 38999,
    paid: 0,
    paymentStatus: "Pending",
    status: "Pending",
    paymentMethod: "Not Paid",
  },
  {
    id: "DD-BK-2026-006",
    package: "Udaipur Luxury Escape",
    destination: "Udaipur",
    image:
      "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?w=900",
    bookingDate: "2026-11-30",
    travelDate: "2026-12-05",
    returnDate: "2026-12-08",
    travellers: 2,
    amount: 27999,
    paid: 27999,
    paymentStatus: "Paid",
    status: "Completed",
    paymentMethod: "Debit Card",
  },
];

const bookingFilters = [
  "All Bookings",
  "Confirmed",
  "Pending",
  "Completed",
  "Cancelled",
];

const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const dateFormat = (value) =>
  new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export default function MyBookings() {
  const [bookings] = useState(initialBookings);
  const [activeFilter, setActiveFilter] = useState("All Bookings");
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  const stats = useMemo(
    () => ({
      total: bookings.length,
      confirmed: bookings.filter((item) => item.status === "Confirmed").length,
      pending: bookings.filter((item) => item.status === "Pending").length,
      completed: bookings.filter((item) => item.status === "Completed").length,
      cancelled: bookings.filter((item) => item.status === "Cancelled").length,
      paid: bookings.reduce((sum, item) => sum + item.paid, 0),
    }),
    [bookings]
  );

  const visibleBookings = useMemo(() => {
    let result = [...bookings];

    if (activeFilter !== "All Bookings") {
      result = result.filter((item) => item.status === activeFilter);
    }

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter(
        (item) =>
          item.id.toLowerCase().includes(query) ||
          item.destination.toLowerCase().includes(query) ||
          item.package.toLowerCase().includes(query)
      );
    }

    result.sort((a, b) => {
      const first = new Date(a.bookingDate).getTime();
      const second = new Date(b.bookingDate).getTime();

      return sortOrder === "newest" ? second - first : first - second;
    });

    return result;
  }, [bookings, activeFilter, search, sortOrder]);

  const getStatusClass = (status) => status.toLowerCase();

  const downloadInvoice = (booking) => {
    const invoice = [
      "DREAM DESTINATION",
      "Travel Booking Invoice",
      "----------------------------------------",
      `Booking ID: ${booking.id}`,
      `Package: ${booking.package}`,
      `Destination: ${booking.destination}`,
      `Booking Date: ${dateFormat(booking.bookingDate)}`,
      `Travel Date: ${dateFormat(booking.travelDate)}`,
      `Return Date: ${dateFormat(booking.returnDate)}`,
      `Travellers: ${booking.travellers}`,
      `Payment Method: ${booking.paymentMethod}`,
      `Payment Status: ${booking.paymentStatus}`,
      `Total Amount: ${money(booking.amount)}`,
      `Amount Paid: ${money(booking.paid)}`,
      `Balance: ${money(Math.max(booking.amount - booking.paid, 0))}`,
      "----------------------------------------",
      "This is a demo invoice generated by the website.",
      "It is not a tax invoice or proof of payment.",
    ].join("\n");

    const file = new Blob([invoice], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(file);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = `Dream-Destination-${booking.id}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="my-bookings-page">
      <div className="my-bookings-container">
        <section className="bookings-hero">
          <div className="bookings-hero-content">
            <span className="bookings-eyebrow">YOUR RESERVATIONS</span>
            <h1>My Bookings</h1>
            <p>
              Keep every travel reservation organised. Track booking
              confirmations, payment updates and your upcoming holidays.
            </p>
            <Link to="/destinations" className="bookings-hero-btn">
              Discover Your Next Trip <span>→</span>
            </Link>
          </div>

          <div className="bookings-hero-art">
            <div className="bookings-ticket">
              <span>YOUR JOURNEY</span>
              <strong>DD</strong>
              <div className="ticket-line" />
              <small>TRAVEL • EXPLORE • REPEAT</small>
            </div>
          </div>
        </section>

        <section className="bookings-stats">
          <div className="booking-stat-card">
            <div className="booking-stat-icon booking-total-icon">▤</div>
            <div>
              <span>Total Bookings</span>
              <h2>{stats.total.toString().padStart(2, "0")}</h2>
              <small>All reservations</small>
            </div>
          </div>

          <div className="booking-stat-card">
            <div className="booking-stat-icon booking-confirmed-icon">✓</div>
            <div>
              <span>Confirmed</span>
              <h2>{stats.confirmed.toString().padStart(2, "0")}</h2>
              <small>Successfully booked</small>
            </div>
          </div>

          <div className="booking-stat-card">
            <div className="booking-stat-icon booking-pending-icon">◷</div>
            <div>
              <span>Pending</span>
              <h2>{stats.pending.toString().padStart(2, "0")}</h2>
              <small>Awaiting confirmation</small>
            </div>
          </div>

          <div className="booking-stat-card">
            <div className="booking-stat-icon booking-completed-icon">✦</div>
            <div>
              <span>Completed</span>
              <h2>{stats.completed.toString().padStart(2, "0")}</h2>
              <small>Travel completed</small>
            </div>
          </div>
        </section>

        <section className="booking-payment-summary">
          <div className="payment-summary-left">
            <div className="payment-summary-icon">₹</div>
            <div>
              <span>Total Amount Paid</span>
              <h2>{money(stats.paid)}</h2>
              <small>Combined payments in this demo account</small>
            </div>
          </div>
          <div className="payment-summary-note">
            <span className="payment-summary-dot" />
            Payment information shown is sample data
          </div>
        </section>

        <section className="bookings-list-section">
          <div className="bookings-heading">
            <div>
              <span className="bookings-section-label">BOOKING MANAGEMENT</span>
              <h2>Your Reservations</h2>
              <p>View your booking history and payment information.</p>
            </div>
            <Link to="/destinations" className="new-booking-btn">
              + Book a Trip
            </Link>
          </div>

          <div className="bookings-toolbar">
            <div className="booking-filter-tabs">
              {bookingFilters.map((filter) => (
                <button
                  key={filter}
                  className={
                    activeFilter === filter
                      ? "booking-filter active"
                      : "booking-filter"
                  }
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}
                  <span>
                    {filter === "All Bookings" && stats.total}
                    {filter === "Confirmed" && stats.confirmed}
                    {filter === "Pending" && stats.pending}
                    {filter === "Completed" && stats.completed}
                    {filter === "Cancelled" && stats.cancelled}
                  </span>
                </button>
              ))}
            </div>

            <div className="bookings-search-row">
              <div className="booking-search">
                <span>⌕</span>
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search booking ID, package or destination..."
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                  >
                    ×
                  </button>
                )}
              </div>

              <select
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
                aria-label="Sort bookings"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>

          <div className="bookings-result-count">
            Showing <strong>{visibleBookings.length}</strong> of{" "}
            <strong>{bookings.length}</strong> bookings
          </div>

          {visibleBookings.length > 0 ? (
            <div className="bookings-list">
              {visibleBookings.map((booking) => {
                const balance = Math.max(booking.amount - booking.paid, 0);

                return (
                  <article className="booking-card" key={booking.id}>
                    <div className="booking-card-image">
                      <img src={booking.image} alt={booking.destination} />
                      <span
                        className={`booking-status ${getStatusClass(
                          booking.status
                        )}`}
                      >
                        {booking.status}
                      </span>
                    </div>

                    <div className="booking-card-body">
                      <div className="booking-card-header">
                        <div>
                          <span className="booking-destination-label">
                            YOUR DESTINATION
                          </span>
                          <h3>{booking.destination}</h3>
                          <p>{booking.package}</p>
                        </div>

                        <div className="booking-id-block">
                          <span>BOOKING REFERENCE</span>
                          <strong>{booking.id}</strong>
                          <small>
                            Booked on {dateFormat(booking.bookingDate)}
                          </small>
                        </div>
                      </div>

                      <div className="booking-info-grid">
                        <div>
                          <span>Travel Date</span>
                          <strong>{dateFormat(booking.travelDate)}</strong>
                        </div>
                        <div>
                          <span>Return Date</span>
                          <strong>{dateFormat(booking.returnDate)}</strong>
                        </div>
                        <div>
                          <span>Travellers</span>
                          <strong>
                            {booking.travellers}{" "}
                            {booking.travellers === 1 ? "Person" : "People"}
                          </strong>
                        </div>
                        <div>
                          <span>Payment Method</span>
                          <strong>{booking.paymentMethod}</strong>
                        </div>
                      </div>

                      <div className="booking-payment-row">
                        <div className="booking-amount-block">
                          <span>Total Amount</span>
                          <strong>{money(booking.amount)}</strong>
                        </div>

                        <div className="booking-paid-block">
                          <span>Amount Paid</span>
                          <strong>{money(booking.paid)}</strong>
                        </div>

                        <div className="booking-balance-block">
                          <span>Balance</span>
                          <strong>{money(balance)}</strong>
                        </div>

                        <div className="booking-payment-status">
                          <span>Payment Status</span>
                          <strong
                            className={`payment-status ${getStatusClass(
                              booking.paymentStatus
                            )}`}
                          >
                            {booking.paymentStatus}
                          </strong>
                        </div>
                      </div>

                      <div className="booking-card-footer">
                        <span className="booking-footer-message">
                          {booking.status === "Confirmed" &&
                            "Your reservation is confirmed."}
                          {booking.status === "Pending" &&
                            "Your reservation is awaiting confirmation."}
                          {booking.status === "Completed" &&
                            "Thank you for travelling with us."}
                          {booking.status === "Cancelled" &&
                            "This reservation has been cancelled."}
                        </span>

                        <div className="booking-actions">
                          <button
                            type="button"
                            className="invoice-btn"
                            onClick={() => downloadInvoice(booking)}
                          >
                            ↓ Invoice
                          </button>
                          <Link
                            to={`/user/bookings/${booking.id}`}
                            className="view-booking-btn"
                          >
                            View Details <span>→</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="bookings-empty">
              <div className="bookings-empty-icon">▤</div>
              <h3>No bookings found</h3>
              <p>
                {search
                  ? "Try searching with a different booking ID or destination."
                  : "There are no bookings in this category yet."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveFilter("All Bookings");
                }}
              >
                View All Bookings
              </button>
            </div>
          )}
        </section>

        <section className="booking-help-banner">
          <div className="booking-help-icon">?</div>
          <div>
            <h3>Need help with a booking?</h3>
            <p>
              Our travel support team is here to help with your reservation
              questions.
            </p>
          </div>
          <Link to="/contact-us">Contact Support <span>→</span></Link>
        </section>
      </div>
    </div>
  );
}
