
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./BookingRequest.css";

const packages = [
  {
    title: "Royal Rajasthan Escape",
    price: 24999,
    location: "Jaipur · Jodhpur · Udaipur",
    duration: "7 Days / 6 Nights",
  },
  {
    title: "Himachal Mountain Retreat",
    price: 18999,
    location: "Shimla · Manali",
    duration: "6 Days / 5 Nights",
  },
  {
    title: "Kerala Serenity",
    price: 21999,
    location: "Munnar · Alleppey · Kochi",
    duration: "6 Days / 5 Nights",
  },
  {
    title: "Goa Coastal Holiday",
    price: 14999,
    location: "North Goa · South Goa",
    duration: "4 Days / 3 Nights",
  },
  {
    title: "Ladakh Adventure Trail",
    price: 32999,
    location: "Leh · Nubra Valley · Pangong",
    duration: "8 Days / 7 Nights",
  },
];

const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export default function BookingRequest() {
  const navigate = useNavigate();

  const [packageIndex, setPackageIndex] = useState(0);
  const [startDate, setStartDate] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [rooms, setRooms] = useState(1);
  const [error, setError] = useState("");

  const selectedPackage = packages[packageIndex];

  const adultsTotal = selectedPackage.price * adults;
  const childrenTotal =
    Math.round(selectedPackage.price * 0.7) * children;
  const subtotal = adultsTotal + childrenTotal;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;

  const today = new Date().toLocaleDateString("en-CA");

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!startDate || startDate < today) {
      setError("Please select a valid travel date.");
      return;
    }

    const booking = {
      package: selectedPackage,
      startDate,
      adults,
      children,
      rooms,
      total,
    };

    localStorage.setItem(
      "dreamDestinationBooking",
      JSON.stringify(booking)
    );

    navigate("/booking/checkout");
  };

  const handleCancel = () => {
    navigate("/tour-packages");
  };

  return (
    <main className="booking-request-page">
      <section className="booking-hero">
        <div className="booking-container">
          <span className="booking-eyebrow">
            YOUR JOURNEY STARTS HERE
          </span>

          <h1>Plan your escape.</h1>

          <p>
            Every great journey begins with a dream.
            Tell us about yours.
          </p>
        </div>
      </section>

      <section className="booking-container booking-content">
        <div className="booking-progress">
          <div className="progress-step active">
            <span>1</span>
            <p>Your trip</p>
          </div>
          <div className="progress-line" />
          <div className="progress-step">
            <span>2</span>
            <p>Your details</p>
          </div>
          <div className="progress-line" />
          <div className="progress-step">
            <span>3</span>
            <p>Payment</p>
          </div>
          <div className="progress-line" />
          <div className="progress-step">
            <span>4</span>
            <p>Confirmation</p>
          </div>
        </div>

        <div className="booking-layout">
          <form
            className="booking-form-card"
            onSubmit={handleSubmit}
          >
            <div className="booking-card-heading">
              <span className="booking-icon">✈</span>
              <div>
                <h2>Your trip details</h2>
                <p>
                  Choose your destination, dates and travellers.
                </p>
              </div>
            </div>

            <div className="booking-form-group">
              <label htmlFor="package">
                Destination or package
              </label>

              <select
                id="package"
                value={packageIndex}
                onChange={(event) =>
                  setPackageIndex(Number(event.target.value))
                }
              >
                {packages.map((item, index) => (
                  <option value={index} key={item.title}>
                    {item.title} — {money(item.price)} / person
                  </option>
                ))}
              </select>

              <div className="package-information">
                <span>📍 {selectedPackage.location}</span>
                <span>◷ {selectedPackage.duration}</span>
              </div>
            </div>

            <div className="booking-form-group">
              <label htmlFor="startDate">
                Preferred travel date
              </label>

              <input
                id="startDate"
                type="date"
                min={today}
                value={startDate}
                onChange={(event) =>
                  setStartDate(event.target.value)
                }
                required
              />

              <small>
                Select the date you would like your journey to begin.
              </small>
            </div>

            <div className="booking-guests-section">
              <div className="guest-section-heading">
                <h3>Guests and rooms</h3>
                <p>Who is joining your journey?</p>
              </div>

              <div className="guest-input-grid">
                <div className="guest-input">
                  <label htmlFor="adults">Adults</label>
                  <small>Age 13+</small>
                  <input
                    id="adults"
                    type="number"
                    min="1"
                    max="20"
                    value={adults}
                    onChange={(event) =>
                      setAdults(
                        Math.max(
                          1,
                          Math.min(20, Number(event.target.value) || 1)
                        )
                      )
                    }
                  />
                </div>

                <div className="guest-input">
                  <label htmlFor="children">Children</label>
                  <small>Age 0–12</small>
                  <input
                    id="children"
                    type="number"
                    min="0"
                    max="12"
                    value={children}
                    onChange={(event) =>
                      setChildren(
                        Math.max(
                          0,
                          Math.min(12, Number(event.target.value) || 0)
                        )
                      )
                    }
                  />
                </div>

                <div className="guest-input">
                  <label htmlFor="rooms">Rooms</label>
                  <small>Accommodation</small>
                  <input
                    id="rooms"
                    type="number"
                    min="1"
                    max="10"
                    value={rooms}
                    onChange={(event) =>
                      setRooms(
                        Math.max(
                          1,
                          Math.min(10, Number(event.target.value) || 1)
                        )
                      )
                    }
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="booking-form-error" role="alert">
                {error}
              </div>
            )}

            <div className="booking-form-actions">
              <Link to="/tour-packages">
                ← Back to packages
              </Link>

              <div className="booking-action-buttons">
                <button
                  type="button"
                  className="booking-cancel-btn"
                  onClick={handleCancel}
                >
                  Cancel
                </button>

                <button type="submit">
                  Continue to traveller details
                  <span>→</span>
                </button>
              </div>
            </div>

            <p className="booking-security-note">
              🔒 Your trip details are saved on this device.
            </p>
          </form>

          <aside className="booking-price-card">
            <div className="price-card-heading">
              <div>
                <span>YOUR JOURNEY</span>
                <h2>{selectedPackage.title}</h2>
              </div>
              <span className="price-star">✦</span>
            </div>

            <p className="price-location">
              {selectedPackage.location}
            </p>

            <p className="price-duration">
              {selectedPackage.duration}
            </p>

            <div className="price-meta">
              <span>📅 {startDate || "Travel date not selected"}</span>
              <span>♙ {adults} Adults, {children} Children</span>
              <span>▦ {rooms} Rooms</span>
            </div>

            <div className="price-divider" />

            <div className="price-row">
              <span>Adults × {adults}</span>
              <strong>{money(adultsTotal)}</strong>
            </div>

            {children > 0 && (
              <div className="price-row">
                <span>Children × {children}</span>
                <strong>{money(childrenTotal)}</strong>
              </div>
            )}

            <div className="price-row">
              <span>Taxes and fees (5%)</span>
              <strong>{money(tax)}</strong>
            </div>

            <div className="price-divider" />

            <div className="price-total">
              <span>Total to pay</span>
              <strong>{money(total)}</strong>
            </div>

            <p className="price-note">
              Indicative demo pricing. Final availability and price
              will be confirmed by our travel team.
            </p>
          </aside>
        </div>

        <div className="booking-bottom-links">
          <Link to="/tour-packages">
            ← Explore more journeys
          </Link>
          <Link to="/travel-enquiry">
            Need help? Talk to our team
          </Link>
        </div>
      </section>
    </main>
  );
}
