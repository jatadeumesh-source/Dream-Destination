
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Payment.css";

const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

export default function Payment() {
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [method, setMethod] = useState("upi");
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  const [upiId, setUpiId] = useState("");
  const [card, setCard] = useState({
    number: "",
    name: "",
    expiry: "",
    cvv: "",
  });
  const [bank, setBank] = useState("");

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("dreamDestinationBooking")
      );
      setBooking(saved);
    } catch {
      setBooking(null);
    }
  }, []);

  const updateCard = (field, value) => {
    setCard((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handlePayment = (event) => {
    event.preventDefault();
    setError("");

    if (!booking) {
      setError("No active booking found.");
      return;
    }

    if (method === "upi" && !/^[\w.-]+@[\w.-]+$/.test(upiId)) {
      setError("Please enter a valid demo UPI ID.");
      return;
    }

    if (method === "card") {
      if (card.number.replace(/\s/g, "").length !== 16) {
        setError("Please enter a valid 16-digit demo card number.");
        return;
      }

      if (!card.name.trim() || !/^\d{2}\/\d{2}$/.test(card.expiry) || !/^\d{3,4}$/.test(card.cvv)) {
        setError("Please enter valid demo card details.");
        return;
      }
    }

    if (method === "netbanking" && !bank) {
      setError("Please select a bank.");
      return;
    }

    setProcessing(true);

    const payment = {
      ...booking,
      paymentMethod: method,
      paymentStatus: "demo-success",
      paymentDate: new Date().toISOString(),
    };

    localStorage.setItem(
      "dreamDestinationBooking",
      JSON.stringify(payment)
    );

    setTimeout(() => {
      navigate("/booking/payment-result");
    }, 700);
  };

  if (!booking) {
    return (
      <main className="payment-page">
        <div className="payment-container">
          <div className="payment-empty">
            <h2>No active booking found</h2>
            <p>Please start a booking before making payment.</p>
            <Link to="/booking/request">Start booking →</Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="payment-page">
      <section className="payment-hero">
        <div className="payment-container">
          <span>THE FINAL STEP</span>
          <h1>Complete your payment.</h1>
          <p>
            Review your booking and choose your preferred
            demo payment method.
          </p>
        </div>
      </section>

      <section className="payment-container payment-content">
        <div className="payment-progress">
          <div className="payment-step completed">
            <span>✓</span>
            <p>Your trip</p>
          </div>
          <div className="payment-progress-line completed" />
          <div className="payment-step completed">
            <span>✓</span>
            <p>Your details</p>
          </div>
          <div className="payment-progress-line completed" />
          <div className="payment-step active">
            <span>3</span>
            <p>Payment</p>
          </div>
          <div className="payment-progress-line" />
          <div className="payment-step">
            <span>4</span>
            <p>Confirmation</p>
          </div>
        </div>

        <div className="payment-layout">
          <form
            className="payment-form-card"
            onSubmit={handlePayment}
          >
            <div className="payment-heading">
              <span>▣</span>
              <div>
                <h2>Choose payment method</h2>
                <p>Select how you would like to pay.</p>
              </div>
            </div>

            <div className="payment-methods">
              <button
                type="button"
                className={`payment-method ${method === "upi" ? "selected" : ""}`}
                onClick={() => setMethod("upi")}
              >
                <span className="method-icon">↗</span>
                <span>
                  <strong>UPI</strong>
                  <small>Google Pay, PhonePe, Paytm</small>
                </span>
                <span className="method-radio" />
              </button>

              <button
                type="button"
                className={`payment-method ${method === "card" ? "selected" : ""}`}
                onClick={() => setMethod("card")}
              >
                <span className="method-icon">▰</span>
                <span>
                  <strong>Credit / Debit Card</strong>
                  <small>Visa, Mastercard, RuPay</small>
                </span>
                <span className="method-radio" />
              </button>

              <button
                type="button"
                className={`payment-method ${method === "netbanking" ? "selected" : ""}`}
                onClick={() => setMethod("netbanking")}
              >
                <span className="method-icon">▥</span>
                <span>
                  <strong>Net Banking</strong>
                  <small>Pay using your bank account</small>
                </span>
                <span className="method-radio" />
              </button>
            </div>

            <div className="payment-detail-section">
              {method === "upi" && (
                <div className="payment-field">
                  <label htmlFor="upi">UPI ID</label>
                  <input
                    id="upi"
                    type="text"
                    placeholder="example@upi"
                    value={upiId}
                    onChange={(event) => setUpiId(event.target.value)}
                  />
                  <small>Enter a demo UPI ID to continue.</small>
                </div>
              )}

              {method === "card" && (
                <div className="card-fields">
                  <div className="payment-field">
                    <label htmlFor="card-number">Demo card number</label>
                    <input
                      id="card-number"
                      type="text"
                      inputMode="numeric"
                      maxLength="19"
                      placeholder="1234 5678 9012 3456"
                      value={card.number}
                      onChange={(event) =>
                        updateCard(
                          "number",
                          event.target.value
                            .replace(/\D/g, "")
                            .slice(0, 16)
                            .replace(/(\d{4})(?=\d)/g, "$1 ")
                        )
                      }
                    />
                  </div>

                  <div className="payment-field">
                    <label htmlFor="card-name">Cardholder name</label>
                    <input
                      id="card-name"
                      type="text"
                      placeholder="Name on card"
                      value={card.name}
                      onChange={(event) =>
                        updateCard("name", event.target.value)
                      }
                    />
                  </div>

                  <div className="card-small-fields">
                    <div className="payment-field">
                      <label htmlFor="expiry">Expiry (MM/YY)</label>
                      <input
                        id="expiry"
                        type="text"
                        maxLength="5"
                        placeholder="MM/YY"
                        value={card.expiry}
                        onChange={(event) =>
                          updateCard("expiry", event.target.value)
                        }
                      />
                    </div>

                    <div className="payment-field">
                      <label htmlFor="cvv">CVV</label>
                      <input
                        id="cvv"
                        type="password"
                        inputMode="numeric"
                        maxLength="4"
                        placeholder="•••"
                        value={card.cvv}
                        onChange={(event) =>
                          updateCard(
                            "cvv",
                            event.target.value.replace(/\D/g, "")
                          )
                        }
                      />
                    </div>
                  </div>

                  <small className="demo-card-note">
                    Demo only. Never enter real card information.
                  </small>
                </div>
              )}

              {method === "netbanking" && (
                <div className="payment-field">
                  <label htmlFor="bank">Select your bank</label>
                  <select
                    id="bank"
                    value={bank}
                    onChange={(event) => setBank(event.target.value)}
                  >
                    <option value="">Choose a bank</option>
                    <option value="SBI">State Bank of India</option>
                    <option value="HDFC">HDFC Bank</option>
                    <option value="ICICI">ICICI Bank</option>
                    <option value="Axis">Axis Bank</option>
                    <option value="Kotak">Kotak Mahindra Bank</option>
                  </select>
                </div>
              )}
            </div>

            {error && (
              <div className="payment-error" role="alert">
                {error}
              </div>
            )}

            <div className="payment-actions">
              <Link to="/booking/checkout">
                ← Back to details
              </Link>

              <button type="submit" disabled={processing}>
                {processing
                  ? "Processing demo..."
                  : `Pay ${money(booking.total)} →`}
              </button>
            </div>

            <p className="payment-security">
              🔒 Demo payment only. No real money will be charged.
            </p>
          </form>

          <aside className="payment-summary">
            <span className="payment-summary-label">
              YOUR BOOKING
            </span>

            <h2>{booking.package.title}</h2>
            <p>{booking.package.location}</p>

            <div className="payment-summary-info">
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

            <div className="payment-summary-divider" />

            <div className="payment-total">
              <span>Amount to pay</span>
              <strong>{money(booking.total)}</strong>
            </div>

            <div className="payment-demo-notice">
              <span>ⓘ</span>
              <p>
                This is a simulated payment experience for
                your project demonstration.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
