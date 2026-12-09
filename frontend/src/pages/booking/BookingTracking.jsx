
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./BookingTracking.css";

function money(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

export default function BookingTracking() {
  const [booking, setBooking] = useState(null);
  const [searchReference, setSearchReference] = useState("");
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    try {
      const savedBooking = JSON.parse(
        localStorage.getItem("dreamDestinationBooking")
      );

      setBooking(savedBooking);
    } catch {
      setBooking(null);
    }
  }, []);

  function handleSearch(event) {
    event.preventDefault();
    setSearched(true);
  }

  const hasMatch =
    booking?.bookingReference &&
    searchReference.trim().toLowerCase() ===
      booking.bookingReference.toLowerCase();

  const packageDetails = booking?.package || {};

  const isCancelled = booking?.bookingStatus === "cancelled";
  const isConfirmed = booking?.bookingStatus === "confirmed";
  const isPaymentSuccessful =
    booking?.paymentStatus === "demo-success";

  const steps = [
    {
      title: "Booking Created",
      description: "Your booking details have been saved.",
      completed: Boolean(booking),
    },
    {
      title: "Traveller Details",
      description: "Traveller and contact information saved.",
      completed: Boolean(
        booking?.travellers?.length && booking?.contact?.email
      ),
    },
    {
      title: "Payment",
      description: isPaymentSuccessful
        ? "Demo payment successfully recorded."
        : "Payment has not been verified.",
      completed: isPaymentSuccessful,
    },
    {
      title: "Booking Confirmation",
      description: isCancelled
        ? "This booking was cancelled."
        : "Booking reference and confirmation status.",
      completed: isConfirmed,
    },
  ];

  return (
    <main className="booking-tracking-page">
      <div className="tracking-container">
        <header className="tracking-header">
          <Link to="/" className="tracking-brand">
            Dream<span>Destination</span>
          </Link>

          <span className="tracking-header-label">
            BOOKING TRACKING
          </span>
        </header>

        <section className="tracking-hero">
          <span className="tracking-eyebrow">
            YOUR JOURNEY, YOUR WAY
          </span>

          <h1>Track Your Booking</h1>

          <p>
            Enter your booking reference to view your saved travel
            booking details and current demo progress.
          </p>
        </section>

        <section className="tracking-search-card">
          <h2>Find Your Booking</h2>

          <p>
            Enter the booking reference generated during confirmation.
          </p>

          <form
            onSubmit={handleSearch}
            className="tracking-search-form"
          >
            <input
              type="text"
              value={searchReference}
              onChange={(event) => {
                setSearchReference(event.target.value);
                setSearched(false);
              }}
              placeholder="Example: DD12345678"
              aria-label="Booking reference"
              required
            />

            <button type="submit">Track Booking</button>
          </form>
        </section>

        {searched && !hasMatch && (
          <div className="tracking-message tracking-error">
            <strong>Booking Not Found</strong>

            <p>
              No matching booking was found in this browser.
              Please check your reference number.
            </p>
          </div>
        )}

        {searched && hasMatch && (
          <>
            <section className="tracking-result-card">
              <div className="tracking-result-heading">
                <div>
                  <span>BOOKING REFERENCE</span>
                  <h2>{booking.bookingReference}</h2>
                </div>

                <span
                  className={`tracking-result-status ${
                    isCancelled
                      ? "cancelled"
                      : isConfirmed
                      ? "confirmed"
                      : "pending"
                  }`}
                >
                  {isCancelled
                    ? "Cancelled"
                    : isConfirmed
                    ? "Confirmed (Demo)"
                    : "Pending"}
                </span>
              </div>

              <div className="tracking-package">
                <div className="tracking-package-icon">✈</div>

                <div>
                  <h3>
                    {packageDetails.title || "Travel Package"}
                  </h3>

                  <p>{packageDetails.location || "India"}</p>

                  <span>
                    {packageDetails.duration || "Travel Package"}
                  </span>
                </div>
              </div>

              <div className="tracking-details-grid">
                <div>
                  <span>Travel Date</span>

                  <strong>
                    {booking.startDate
                      ? new Date(
                          `${booking.startDate}T00:00:00`
                        ).toLocaleDateString("en-IN")
                      : "Not provided"}
                  </strong>
                </div>

                <div>
                  <span>Travellers</span>

                  <strong>
                    {(Number(booking.adults) || 0) +
                      (Number(booking.children) || 0)}{" "}
                    Person(s)
                  </strong>
                </div>

                <div>
                  <span>Total Amount</span>
                  <strong>{money(booking.total)}</strong>
                </div>

                <div>
                  <span>Payment Status</span>

                  <strong>
                    {isPaymentSuccessful
                      ? "Demo Successful"
                      : "Not Verified"}
                  </strong>
                </div>
              </div>

              {isCancelled && (
                <div className="tracking-cancelled-notice">
                  <strong>Booking Cancelled</strong>
                  <p>
                    This booking has been marked as cancelled in
                    the demo system.
                  </p>
                </div>
              )}
            </section>

            <section className="tracking-progress-card">
              <h2>Booking Progress</h2>

              <p className="tracking-progress-intro">
                Follow the steps completed in your booking flow.
              </p>

              <div className="tracking-timeline">
                {steps.map((step, index) => (
                  <div
                    className={`tracking-step ${
                      step.completed ? "completed" : ""
                    }`}
                    key={step.title}
                  >
                    <div className="tracking-step-marker">
                      {step.completed ? "✓" : index + 1}
                    </div>

                    <div className="tracking-step-content">
                      <h3>{step.title}</h3>
                      <p>{step.description}</p>

                      <span>
                        {step.completed
                          ? "Completed"
                          : isCancelled && index === 3
                          ? "Cancelled"
                          : "Pending"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <div className="tracking-actions">
              {isConfirmed && (
                <Link to="/booking/confirmation">
                  View Confirmation
                </Link>
              )}

              <Link to="/">Return to Home</Link>
            </div>
          </>
        )}

        {!searched && (
          <div className="tracking-hint">
            <span>i</span>

            <p>
              Your booking details are currently stored in this
              browser. Enter your booking reference to view them.
            </p>
          </div>
        )}

        <div className="tracking-demo-note">
          <strong>Demo Tracking Notice</strong>

          <p>
            This tracking system uses browser localStorage. It does
            not connect to a live booking server, airline, hotel or
            payment gateway.
          </p>
        </div>

        <footer className="tracking-footer">
          Dream Destination · Explore India, Create Memories.
        </footer>
      </div>
    </main>
  );
}
