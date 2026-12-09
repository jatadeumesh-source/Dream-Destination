
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./PaymentResult.css";

function money(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

export default function PaymentResult() {
  const navigate = useNavigate();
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
      <main className="payment-result-page">
        <section className="result-card result-empty">
          <div className="result-icon">!</div>
          <h1>Payment Details Not Found</h1>
          <p>
            We could not find your booking details. Please start a new booking.
          </p>
          <Link to="/booking/request" className="result-primary-btn">
            Start New Booking
          </Link>
        </section>
      </main>
    );
  }

  const isSuccess = booking.paymentStatus === "demo-success";

  return (
    <main className="payment-result-page">
      <div className="result-container">
        <div className="result-top">
          <Link to="/" className="result-brand">
            Dream<span>Destination</span>
          </Link>
          <span className="result-demo-label">DEMO PAYMENT</span>
        </div>

        <section className="result-card">
          <div className={`result-icon ${isSuccess ? "success" : "failed"}`}>
            {isSuccess ? "✓" : "×"}
          </div>

          <span className="result-eyebrow">
            {isSuccess ? "PAYMENT COMPLETED" : "PAYMENT NOT COMPLETED"}
          </span>

          <h1>
            {isSuccess
              ? "Payment Successful!"
              : "Payment Failed"}
          </h1>

          <p className="result-description">
            {isSuccess
              ? "Your demo payment has been recorded. Continue to review your booking confirmation."
              : "Your payment could not be completed. You can return and try again."}
          </p>

          <div className="result-amount">
            <span>Amount {isSuccess ? "Paid" : "Attempted"}</span>
            <strong>{money(booking.total)}</strong>
          </div>

          <div className="result-details">
            <div>
              <span>Package</span>
              <strong>{booking.package?.title || "Travel Package"}</strong>
            </div>

            <div>
              <span>Payment Method</span>
              <strong>
                {booking.paymentMethod
                  ? booking.paymentMethod.toUpperCase()
                  : "Not available"}
              </strong>
            </div>

            <div>
              <span>Payment Status</span>
              <strong className={isSuccess ? "status-success" : "status-failed"}>
                {isSuccess ? "Demo Successful" : "Failed"}
              </strong>
            </div>

            <div>
              <span>Payment Date</span>
              <strong>
                {booking.paymentDate
                  ? new Date(booking.paymentDate).toLocaleString("en-IN")
                  : "Not available"}
              </strong>
            </div>
          </div>

          {isSuccess ? (
            <button
              className="result-primary-btn"
              onClick={() => navigate("/booking/confirmation")}
            >
              Continue to Booking Confirmation
            </button>
          ) : (
            <button
              className="result-primary-btn"
              onClick={() => navigate("/booking/payment")}
            >
              Try Payment Again
            </button>
          )}

          <Link to="/" className="result-home-link">
            Return to Home
          </Link>
        </section>

        <p className="result-footer">
          Secure Travel Booking Experience · Dream Destination
        </p>
      </div>
    </main>
  );
}
