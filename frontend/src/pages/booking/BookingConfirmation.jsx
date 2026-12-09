
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./BookingConfirmation.css";

function money(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

export default function BookingConfirmation() {
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedBooking = JSON.parse(
        localStorage.getItem("dreamDestinationBooking")
      );

      // No booking found
      if (!savedBooking) {
        navigate("/booking/request", { replace: true });
        return;
      }

      // Cancelled booking cannot be confirmed
      if (savedBooking.bookingStatus === "cancelled") {
        navigate("/booking/cancelled", { replace: true });
        return;
      }

      // Payment must be successful before confirmation
      if (savedBooking.paymentStatus !== "demo-success") {
        navigate("/booking/payment", { replace: true });
        return;
      }

      // Generate reference only once
      const updatedBooking = {
        ...savedBooking,
        bookingReference:
          savedBooking.bookingReference ||
          `DD${Date.now().toString().slice(-8)}`,
        bookingStatus: "confirmed",
        confirmedAt:
          savedBooking.confirmedAt || new Date().toISOString(),
      };

      localStorage.setItem(
        "dreamDestinationBooking",
        JSON.stringify(updatedBooking)
      );

      setBooking(updatedBooking);
    } catch (error) {
      console.error("Booking confirmation error:", error);
      navigate("/booking/request", { replace: true });
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  if (loading) {
    return (
      <main className="confirmation-page">
        <section className="confirmation-empty">
          <h2>Verifying your booking...</h2>
          <p>Please wait while we check your booking details.</p>
        </section>
      </main>
    );
  }

  if (!booking) {
    return null;
  }

  const packageDetails = booking.package || {};
  const travellers = booking.travellers || [];
  const contact = booking.contact || {};

  return (
    <main className="confirmation-page">
      <div className="confirmation-container">
        <header className="confirmation-header">
          <Link to="/" className="confirmation-brand">
            Dream<span>Destination</span>
          </Link>
          <span className="confirmation-label">
            BOOKING CONFIRMATION
          </span>
        </header>

        <section className="confirmation-hero">
          <div className="confirmation-check">✓</div>
          <span className="confirmation-eyebrow">
            YOUR TRIP IS CONFIRMED
          </span>
          <h1>Booking Confirmation</h1>
          <p>
            Your booking details have been saved. Get ready to explore
            unforgettable destinations with Dream Destination.
          </p>

          <div className="confirmation-reference">
            <span>BOOKING REFERENCE</span>
            <strong>{booking.bookingReference}</strong>
          </div>
        </section>

        <section className="confirmation-content">
          <div className="confirmation-section">
            <div className="confirmation-section-heading">
              <h2>Trip Details</h2>
              <span className="confirmation-status">Confirmed</span>
            </div>

            <div className="confirmation-package">
              <div className="confirmation-package-icon">✈</div>
              <div>
                <h3>{packageDetails.title || "Travel Package"}</h3>
                <p>{packageDetails.location || "India"}</p>
                <span>
                  {packageDetails.duration || "Travel Package"}
                </span>
              </div>
            </div>

            <div className="confirmation-info-grid">
              <div>
                <span>Travel Date</span>
                <strong>
                  {booking.startDate
                    ? new Date(
                        `${booking.startDate}T00:00:00`
                      ).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                    : "Not provided"}
                </strong>
              </div>

              <div>
                <span>Adults</span>
                <strong>{booking.adults || 0}</strong>
              </div>

              <div>
                <span>Children</span>
                <strong>{booking.children || 0}</strong>
              </div>

              <div>
                <span>Rooms</span>
                <strong>{booking.rooms || 1}</strong>
              </div>
            </div>
          </div>

          <div className="confirmation-section">
            <h2>Traveller Details</h2>

            {travellers.length > 0 ? (
              <div className="confirmation-travellers">
                {travellers.map((traveller, index) => (
                  <div
                    className="confirmation-traveller"
                    key={index}
                  >
                    <div className="confirmation-traveller-number">
                      {index + 1}
                    </div>
                    <div>
                      <strong>
                        {[traveller.firstName, traveller.lastName]
                          .filter(Boolean)
                          .join(" ") || `Traveller ${index + 1}`}
                      </strong>
                      <span>Traveller {index + 1}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="confirmation-muted">
                Traveller details not available.
              </p>
            )}

            <div className="confirmation-contact">
              <div>
                <span>Email Address</span>
                <strong>{contact.email || "Not provided"}</strong>
              </div>
              <div>
                <span>Mobile Number</span>
                <strong>{contact.phone || "Not provided"}</strong>
              </div>
            </div>
          </div>

          <div className="confirmation-section">
            <h2>Payment Details</h2>

            <div className="confirmation-payment-row">
              <span>Payment Method</span>
              <strong>
                {(booking.paymentMethod || "Not available").toUpperCase()}
              </strong>
            </div>

            <div className="confirmation-payment-row">
              <span>Payment Status</span>
              <strong className="confirmation-demo-status">
                Demo Payment Successful
              </strong>
            </div>

            <div className="confirmation-total">
              <span>Total Booking Amount</span>
              <strong>{money(booking.total)}</strong>
            </div>

            <p className="confirmation-demo-note">
              This is a demo booking confirmation. No real payment
              transaction or live reservation has been processed.
            </p>
          </div>
        </section>

        <div className="confirmation-actions">
          <button
            className="confirmation-primary-btn"
            onClick={() => navigate("/booking/success")}
          >
            Continue
          </button>

          <Link
            to="/booking/tracking"
            className="confirmation-secondary-btn"
          >
            View Booking Status
          </Link>
        </div>

        <footer className="confirmation-footer">
          Thank you for choosing Dream Destination.
        </footer>
      </div>
    </main>
  );
}
