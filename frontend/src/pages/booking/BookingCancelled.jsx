
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./BookingCancelled.css";

function money(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

export default function BookingCancelled() {
  const [booking, setBooking] = useState(null);

  useEffect(() => {
    try {
      const savedBooking = JSON.parse(
        localStorage.getItem("dreamDestinationBooking")
      );

      if (savedBooking) {
        const cancelledBooking = {
          ...savedBooking,
          bookingStatus: "cancelled",
          cancelledAt: new Date().toISOString(),
        };

        localStorage.setItem(
          "dreamDestinationBooking",
          JSON.stringify(cancelledBooking)
        );

        setBooking(cancelledBooking);
      } else {
        setBooking(null);
      }
    } catch {
      setBooking(null);
    }
  }, []);

  return (
    <main className="booking-cancelled-page">
      <div className="cancelled-container">
        <header className="cancelled-header">
          <Link to="/" className="cancelled-brand">
            Dream<span>Destination</span>
          </Link>
          <span className="cancelled-label">BOOKING STATUS</span>
        </header>

        <section className="cancelled-card">
          <div className="cancelled-icon">×</div>

          <span className="cancelled-eyebrow">BOOKING CANCELLED</span>

          <h1>Your Booking Has Been Cancelled</h1>

          <p className="cancelled-description">
            Your demo booking status has been updated to cancelled.
            You can start a new booking whenever you are ready.
          </p>

          {booking ? (
            <div className="cancelled-details">
              <h2>Previous Booking Details</h2>

              <div className="cancelled-detail-row">
                <span>Package</span>
                <strong>
                  {booking.package?.title || "Travel Package"}
                </strong>
              </div>

              <div className="cancelled-detail-row">
                <span>Booking Reference</span>
                <strong>
                  {booking.bookingReference || "Not generated"}
                </strong>
              </div>

              <div className="cancelled-detail-row">
                <span>Booking Amount</span>
                <strong>{money(booking.total)}</strong>
              </div>

              <div className="cancelled-detail-row">
                <span>Booking Status</span>
                <strong className="cancelled-status">
                  Cancelled
                </strong>
              </div>

              <div className="cancelled-detail-row">
                <span>Payment Status</span>
                <strong className="cancelled-status">
                  {booking.paymentStatus === "demo-success"
                    ? "Demo Payment Successful"
                    : "Not Verified"}
                </strong>
              </div>
            </div>
          ) : (
            <div className="cancelled-no-booking">
              No previous booking details were found.
            </div>
          )}

          <div className="cancelled-notice">
            <strong>Important</strong>
            <p>
              This is a demo cancellation. The booking status is
              stored in your browser's localStorage. No real
              reservation is cancelled and no refund is processed.
              Demo payment status remains unchanged.
            </p>
          </div>

          <div className="cancelled-actions">
            <Link to="/booking/request" className="cancelled-primary-btn">
              Start New Booking
            </Link>

            <Link to="/" className="cancelled-secondary-btn">
              Return to Home
            </Link>
          </div>
        </section>

        <footer className="cancelled-footer">
          Dream Destination · Your journey, your way.
        </footer>
      </div>
    </main>
  );
}
