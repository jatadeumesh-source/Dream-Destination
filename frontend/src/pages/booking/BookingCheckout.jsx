
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./BookingCheckout.css";

const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

export default function BookingCheckout() {
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [travellers, setTravellers] = useState([]);
  const [contact, setContact] = useState({
    email: "",
    phone: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("dreamDestinationBooking")
      );

      if (saved && saved.bookingStatus !== "cancelled") {
        setBooking(saved);

        const count =
          Number(saved.adults || 1) +
          Number(saved.children || 0);

        setTravellers(
          Array.from({ length: count }, () => ({
            firstName: "",
            lastName: "",
          }))
        );
      }
    } catch {
      setBooking(null);
    }
  }, []);

  const updateTraveller = (index, field, value) => {
    setTravellers((current) =>
      current.map((traveller, i) =>
        i === index
          ? { ...traveller, [field]: value }
          : traveller
      )
    );
  };

  const updateContact = (field, value) => {
    setContact((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!booking) {
      setError("Please start your booking first.");
      return;
    }

    const incomplete = travellers.some(
      (traveller) =>
        !traveller.firstName.trim() ||
        !traveller.lastName.trim()
    );

    if (incomplete) {
      setError("Please enter the name of every traveller.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(contact.phone)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    const updatedBooking = {
      ...booking,
      travellers,
      contact,
    };

    localStorage.setItem(
      "dreamDestinationBooking",
      JSON.stringify(updatedBooking)
    );

    navigate("/booking/payment");
  };

  const handleCancelBooking = () => {
    navigate("/booking/cancelled");
  };

  if (!booking) {
    return (
      <main className="checkout-page">
        <div className="checkout-container">
          <div className="checkout-empty">
            <span>✦</span>
            <h2>No active booking found</h2>
            <p>Please select a travel package before continuing.</p>
            <Link to="/booking/request">
              Start your booking →
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <section className="checkout-hero">
        <div className="checkout-container">
          <span>ALMOST THERE</span>
          <h1>Traveller details.</h1>
          <p>
            Tell us who is travelling. Make sure the details
            match your travel documents.
          </p>
        </div>
      </section>

      <section className="checkout-container checkout-content">
        <div className="checkout-progress">
          <div className="checkout-progress-step completed">
            <span>✓</span>
            <p>Your trip</p>
          </div>
          <div className="checkout-progress-line active" />
          <div className="checkout-progress-step active">
            <span>2</span>
            <p>Your details</p>
          </div>
          <div className="checkout-progress-line" />
          <div className="checkout-progress-step">
            <span>3</span>
            <p>Payment</p>
          </div>
          <div className="checkout-progress-line" />
          <div className="checkout-progress-step">
            <span>4</span>
            <p>Confirmation</p>
          </div>
        </div>

        <div className="checkout-layout">
          <form
            className="checkout-form-card"
            onSubmit={handleSubmit}
          >
            <div className="checkout-heading">
              <span>♙</span>
              <div>
                <h2>Traveller information</h2>
                <p>
                  Enter the full names of everyone joining this trip.
                </p>
              </div>
            </div>

            <div className="traveller-list">
              {travellers.map((traveller, index) => (
                <div className="traveller-card" key={index}>
                  <div className="traveller-card-title">
                    <span>0{index + 1}</span>
                    <div>
                      <h3>Traveller {index + 1}</h3>
                      <p>
                        {index < booking.adults
                          ? "Adult traveller"
                          : "Child traveller"}
                      </p>
                    </div>
                  </div>

                  <div className="traveller-fields">
                    <div className="checkout-field">
                      <label htmlFor={`first-${index}`}>
                        First name *
                      </label>
                      <input
                        id={`first-${index}`}
                        type="text"
                        placeholder="Enter first name"
                        value={traveller.firstName}
                        onChange={(event) =>
                          updateTraveller(
                            index,
                            "firstName",
                            event.target.value
                          )
                        }
                        required
                      />
                    </div>

                    <div className="checkout-field">
                      <label htmlFor={`last-${index}`}>
                        Last name *
                      </label>
                      <input
                        id={`last-${index}`}
                        type="text"
                        placeholder="Enter last name"
                        value={traveller.lastName}
                        onChange={(event) =>
                          updateTraveller(
                            index,
                            "lastName",
                            event.target.value
                          )
                        }
                        required
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="contact-section">
              <div className="contact-heading">
                <h3>Contact information</h3>
                <p>
                  Booking updates and details will be shared here.
                </p>
              </div>

              <div className="checkout-field">
                <label htmlFor="email">Email address *</label>
                <input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={contact.email}
                  onChange={(event) =>
                    updateContact("email", event.target.value)
                  }
                  required
                />
              </div>

              <div className="checkout-field">
                <label htmlFor="phone">Mobile number *</label>
                <input
                  id="phone"
                  type="tel"
                  placeholder="10-digit mobile number"
                  maxLength="10"
                  value={contact.phone}
                  onChange={(event) =>
                    updateContact(
                      "phone",
                      event.target.value.replace(/\D/g, "").slice(0, 10)
                    )
                  }
                  required
                />
              </div>
            </div>

            {error && (
              <div className="checkout-error" role="alert">
                {error}
              </div>
            )}

            <div className="checkout-actions">
              <Link to="/booking/request">
                ← Back to trip details
              </Link>

              <button type="submit">
                Continue to payment →
              </button>
            </div>

            <button
              type="button"
              className="checkout-cancel-btn"
              onClick={handleCancelBooking}
            >
              Cancel Booking
            </button>

            <p className="checkout-security">
              🔒 Your information is stored locally for this demo.
            </p>
          </form>

          <aside className="checkout-summary">
            <span className="summary-eyebrow">BOOKING SUMMARY</span>
            <h2>{booking.package.title}</h2>
            <p>{booking.package.location}</p>

            <div className="checkout-summary-info">
              <div>
                <span>Travel date</span>
                <strong>{booking.startDate}</strong>
              </div>
              <div>
                <span>Travellers</span>
                <strong>
                  {booking.adults} Adults, {booking.children} Children
                </strong>
              </div>
              <div>
                <span>Rooms</span>
                <strong>{booking.rooms}</strong>
              </div>
            </div>

            <div className="checkout-summary-divider" />

            <div className="checkout-summary-row">
              <span>Package price</span>
              <strong>
                {money(booking.total / 1.05)}
              </strong>
            </div>

            <div className="checkout-summary-row">
              <span>Taxes & fees</span>
              <strong>
                {money(booking.total - booking.total / 1.05)}
              </strong>
            </div>

            <div className="checkout-summary-divider" />

            <div className="checkout-grand-total">
              <span>Total payable</span>
              <strong>{money(booking.total)}</strong>
            </div>

            <div className="checkout-summary-note">
              <span>✦</span>
              <p>
                Review your traveller details carefully before
                proceeding to the demo payment step.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
