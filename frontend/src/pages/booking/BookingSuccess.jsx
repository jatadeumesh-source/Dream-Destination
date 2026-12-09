
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./BookingSuccess.css";

function money(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

export default function BookingSuccess() {
  const [booking, setBooking] = useState(null);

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

  if (!booking) {
    return (
      <main className="booking-success-page">
        <section className="success-card success-empty">
          <div className="success-icon">!</div>
          <h1>Booking Not Found</h1>
          <p>Please create a booking to view your booking summary.</p>
          <Link to="/booking/request" className="success-primary-btn">
            Start New Booking
          </Link>
        </section>
      </main>
    );
  }

  const packageDetails = booking.package || {};
  const isDemoPayment = booking.paymentStatus === "demo-success";

  return (
    <main className="booking-success-page">
      <div className="success-container">
        <header className="success-header">
          <Link to="/" className="success-brand">
            Dream<span>Destination</span>
          </Link>
          <span className="success-header-label">BOOKING SUMMARY</span>
        </header>

        <section className="success-card">
          <div className="success-icon">✓</div>

          <span className="success-eyebrow">THANK YOU FOR CHOOSING US</span>

          <h1>Your Booking Is Saved!</h1>

          <p className="success-description">
            Your booking details have been saved successfully in this demo.
            Your travel journey starts with a dream.
          </p>

          <div className="success-reference">
            <span>YOUR BOOKING REFERENCE</span>
            <strong>{booking.bookingReference || "Not generated"}</strong>
          </div>

          <div className="success-summary">
            <div className="success-summary-heading">
              <h2>Your Trip Summary</h2>
              <span>Booking Details</span>
            </div>

            <div className="success-trip">
              <div className="success-trip-icon">✈</div>
              <div>
                <h3>{packageDetails.title || "Travel Package"}</h3>
                <p>{packageDetails.location || "India"}</p>
                <span>{packageDetails.duration || "Travel Package"}</span>
              </div>
            </div>

            <div className="success-info">
              <div>
                <span>Travel Date</span>
                <strong>
                  {booking.startDate
                    ? new Date(`${booking.startDate}T00:00:00`).toLocaleDateString(
                        "en-IN",
                        {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        }
                      )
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
                <span>Payment</span>
                <strong>
                  {isDemoPayment ? "Demo Successful" : "Not verified"}
                </strong>
              </div>

              <div>
                <span>Booking Status</span>
                <strong className="success-status">
                  {booking.bookingStatus === "confirmed"
                    ? "Confirmed (Demo)"
                    : "Saved"}
                </strong>
              </div>
            </div>

            <div className="success-total">
              <span>Total Amount</span>
              <strong>{money(booking.total)}</strong>
            </div>
          </div>

          <div className="success-demo-note">
            <strong>Demo Project Notice</strong>
            <p>
              This is a frontend demo confirmation. No real payment, hotel
              reservation or travel service has been booked. Live booking
              features will be connected through the backend and APIs.
            </p>
          </div>

          <div className="success-actions">
            <Link to="/booking/tracking" className="success-primary-btn">
              Track My Booking
            </Link>

            <Link to="/" className="success-secondary-btn">
              Back to Home
            </Link>
          </div>
        </section>

        <footer className="success-footer">
          Made for travellers. Designed for dreamers.
        </footer>
      </div>
    </main>
  );
}
