
import { useParams, Link } from "react-router-dom";
import "./BookingDetails.css";

const bookings = {
  "DD-BK-2026-001": {
    id: "DD-BK-2026-001",
    destination: "Goa",
    packageName: "Goa Luxury Beach Escape",
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2",
    status: "Confirmed",
    paymentStatus: "Paid",
    bookingDate: "05 December 2026",
    startDate: "18 December 2026",
    endDate: "22 December 2026",
    duration: "5 Days / 4 Nights",
    travelers: 2,
    adults: 2,
    children: 0,
    total: 24999,
    paid: 24999,
    paymentMethod: "UPI",
    transaction: "TXN-GOA-2026-001",
    hotel: "Grand Hyatt Goa",
    transport: "Airport Pickup + Private Cab",
    itinerary: [
      ["Day 1", "Arrival in Goa, hotel check-in and beach evening"],
      ["Day 2", "North Goa sightseeing and water activities"],
      ["Day 3", "South Goa churches and heritage tour"],
      ["Day 4", "Leisure day and sunset cruise"],
      ["Day 5", "Breakfast and departure"]
    ]
  },
  "DD-BK-2026-002": {
    id: "DD-BK-2026-002",
    destination: "Manali",
    packageName: "Manali Himalayan Adventure",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23",
    status: "Confirmed",
    paymentStatus: "Partial",
    bookingDate: "02 December 2026",
    startDate: "25 December 2026",
    endDate: "29 December 2026",
    duration: "5 Days / 4 Nights",
    travelers: 3,
    adults: 2,
    children: 1,
    total: 35999,
    paid: 18000,
    paymentMethod: "UPI",
    transaction: "TXN-MAN-2026-002",
    hotel: "Mountain View Resort",
    transport: "Private AC Cab",
    itinerary: [
      ["Day 1", "Arrival and Mall Road exploration"],
      ["Day 2", "Solang Valley adventure"],
      ["Day 3", "Manikaran and local sightseeing"],
      ["Day 4", "Snow activities and leisure"],
      ["Day 5", "Breakfast and departure"]
    ]
  },
  "DD-BK-2026-003": {
    id: "DD-BK-2026-003",
    destination: "Jaipur",
    packageName: "Royal Jaipur Heritage Tour",
    image: "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a",
    status: "Completed",
    paymentStatus: "Paid",
    bookingDate: "10 November 2026",
    startDate: "20 November 2026",
    endDate: "23 November 2026",
    duration: "4 Days / 3 Nights",
    travelers: 2,
    adults: 2,
    children: 0,
    total: 18999,
    paid: 18999,
    paymentMethod: "Card",
    transaction: "TXN-JAI-2026-003",
    hotel: "Royal Heritage Hotel",
    transport: "Private Sedan",
    itinerary: [
      ["Day 1", "City Palace and local markets"],
      ["Day 2", "Amber Fort and Hawa Mahal"],
      ["Day 3", "Jaigarh Fort and cultural evening"],
      ["Day 4", "Breakfast and departure"]
    ]
  },
  "DD-BK-2026-004": {
    id: "DD-BK-2026-004",
    destination: "Kerala",
    packageName: "Kerala Backwater Experience",
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944",
    status: "Cancelled",
    paymentStatus: "Refunded",
    bookingDate: "15 October 2026",
    startDate: "01 November 2026",
    endDate: "06 November 2026",
    duration: "6 Days / 5 Nights",
    travelers: 2,
    adults: 2,
    children: 0,
    total: 28999,
    paid: 28999,
    paymentMethod: "UPI",
    transaction: "TXN-KER-2026-004",
    hotel: "Backwater Premium Resort",
    transport: "Private Cab",
    itinerary: [
      ["Day 1", "Arrival in Kochi"],
      ["Day 2", "Munnar sightseeing"],
      ["Day 3", "Tea gardens"],
      ["Day 4", "Alleppey houseboat"],
      ["Day 5", "Backwater experience"],
      ["Day 6", "Departure"]
    ]
  },
  "DD-BK-2026-005": {
    id: "DD-BK-2026-005",
    destination: "Ladakh",
    packageName: "Ladakh Mountain Expedition",
    image: "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2",
    status: "Pending",
    paymentStatus: "Pending",
    bookingDate: "04 December 2026",
    startDate: "10 January 2027",
    endDate: "16 January 2027",
    duration: "7 Days / 6 Nights",
    travelers: 2,
    adults: 2,
    children: 0,
    total: 45999,
    paid: 0,
    paymentMethod: "Not Paid",
    transaction: "Not generated",
    hotel: "Himalayan Stay",
    transport: "SUV",
    itinerary: [
      ["Day 1", "Arrival and acclimatization"],
      ["Day 2", "Leh local sightseeing"],
      ["Day 3", "Nubra Valley"],
      ["Day 4", "Pangong Lake"],
      ["Day 5", "Mountain exploration"],
      ["Day 6", "Local experiences"],
      ["Day 7", "Departure"]
    ]
  },
  "DD-BK-2026-006": {
    id: "DD-BK-2026-006",
    destination: "Udaipur",
    packageName: "Udaipur Royal Lakeside Retreat",
    image: "https://images.unsplash.com/photo-1590050752117-23a9d7fc6c4b",
    status: "Completed",
    paymentStatus: "Paid",
    bookingDate: "01 October 2026",
    startDate: "15 October 2026",
    endDate: "18 October 2026",
    duration: "4 Days / 3 Nights",
    travelers: 2,
    adults: 2,
    children: 0,
    total: 21999,
    paid: 21999,
    paymentMethod: "Card",
    transaction: "TXN-UDA-2026-006",
    hotel: "Lake Palace View Hotel",
    transport: "Private Cab",
    itinerary: [
      ["Day 1", "Arrival and Lake Pichola"],
      ["Day 2", "City Palace and gardens"],
      ["Day 3", "Fateh Sagar Lake"],
      ["Day 4", "Breakfast and departure"]
    ]
  }
};

const money = (amount) =>
  `₹${Number(amount).toLocaleString("en-IN")}`;

export default function BookingDetails() {
  const { bookingId } = useParams();
  const booking = bookings[bookingId];

  const downloadInvoice = () => {
    const content = `
DREAM DESTINATION
Discover India. Experience Your Dream.

BOOKING INVOICE
--------------------------------
Booking ID: ${booking.id}
Destination: ${booking.destination}
Package: ${booking.packageName}
Booking Date: ${booking.bookingDate}
Travel: ${booking.startDate} to ${booking.endDate}
Travellers: ${booking.travelers}
Status: ${booking.status}

PAYMENT DETAILS
Total Amount: ${money(booking.total)}
Amount Paid: ${money(booking.paid)}
Balance: ${money(booking.total - booking.paid)}
Payment Status: ${booking.paymentStatus}
Transaction: ${booking.transaction}

Thank you for choosing Dream Destination!
This is a demo invoice.
`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${booking.id}-invoice.txt`;
    link.click();

    URL.revokeObjectURL(url);
  };

  if (!booking) {
    return (
      <div className="booking-not-found">
        <span>!</span>
        <h2>Booking Not Found</h2>
        <p>We couldn't find the booking you're looking for.</p>
        <Link to="/user/bookings">Back to My Bookings</Link>
      </div>
    );
  }

  const balance = booking.total - booking.paid;
  const statusClass = booking.status.toLowerCase();

  return (
    <div className="booking-details-page">

      <div className="booking-details-top">
        <div>
          <Link to="/user/bookings" className="booking-back">
            ← Back to My Bookings
          </Link>
          <span className="booking-eyebrow">YOUR TRAVEL RESERVATION</span>
          <h1>Booking Details</h1>
          <p>Manage and review your travel reservation.</p>
        </div>

        <div className="booking-top-actions">
          <span className={`booking-status ${statusClass}`}>
            {booking.status}
          </span>
          <button onClick={downloadInvoice} className="invoice-button">
            ↓ Download Invoice
          </button>
        </div>
      </div>

      <section className="booking-reference-card">
        <div>
          <span>BOOKING REFERENCE</span>
          <h2>{booking.id}</h2>
          <p>Booked on {booking.bookingDate}</p>
        </div>
        <div className="reference-right">
          <span>PAYMENT STATUS</span>
          <strong>{booking.paymentStatus}</strong>
        </div>
      </section>

      <section className="booking-destination-card">
        <img src={booking.image} alt={booking.destination} />
        <div className="destination-card-content">
          <span>YOUR DESTINATION</span>
          <h2>{booking.destination}</h2>
          <h3>{booking.packageName}</h3>
          <div className="destination-meta">
            <span>◷ {booking.duration}</span>
            <span>♙ {booking.travelers} Travellers</span>
          </div>
        </div>
      </section>

      <div className="booking-details-grid">

        <div className="booking-main-column">

          <section className="booking-panel">
            <div className="booking-panel-heading">
              <div>
                <span className="panel-kicker">RESERVATION</span>
                <h2>Travel Information</h2>
              </div>
              <span className="panel-icon">✈</span>
            </div>

            <div className="travel-date-grid">
              <div>
                <span>DEPARTURE DATE</span>
                <strong>{booking.startDate}</strong>
              </div>
              <div>
                <span>RETURN DATE</span>
                <strong>{booking.endDate}</strong>
              </div>
            </div>

            <div className="booking-info-grid">
              <div>
                <span>Destination</span>
                <strong>{booking.destination}</strong>
              </div>
              <div>
                <span>Duration</span>
                <strong>{booking.duration}</strong>
              </div>
              <div>
                <span>Adults</span>
                <strong>{booking.adults}</strong>
              </div>
              <div>
                <span>Children</span>
                <strong>{booking.children}</strong>
              </div>
            </div>
          </section>

          <section className="booking-panel">
            <div className="booking-panel-heading">
              <div>
                <span className="panel-kicker">YOUR JOURNEY</span>
                <h2>Travel Itinerary</h2>
              </div>
              <span className="panel-icon">⌖</span>
            </div>

            <div className="itinerary-list">
              {booking.itinerary.map((item, index) => (
                <div className="itinerary-item" key={item[0]}>
                  <div className="itinerary-marker">
                    {index + 1}
                  </div>
                  <div>
                    <span>{item[0]}</span>
                    <p>{item[1]}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="booking-panel">
            <div className="booking-panel-heading">
              <div>
                <span className="panel-kicker">ACCOMMODATION & TRANSFER</span>
                <h2>Stay & Transport</h2>
              </div>
              <span className="panel-icon">⌂</span>
            </div>

            <div className="service-detail">
              <span className="service-icon">⌂</span>
              <div>
                <span>HOTEL / ACCOMMODATION</span>
                <strong>{booking.hotel}</strong>
              </div>
            </div>

            <div className="service-detail">
              <span className="service-icon">↗</span>
              <div>
                <span>TRANSPORT</span>
                <strong>{booking.transport}</strong>
              </div>
            </div>
            <p className="demo-note">
              Accommodation and transport details are sample information.
              Final arrangements will be shared after confirmation.
            </p>
          </section>

          <section className="booking-panel">
            <div className="booking-panel-heading">
              <div>
                <span className="panel-kicker">RESERVATION PROGRESS</span>
                <h2>Booking Timeline</h2>
              </div>
              <span className="panel-icon">◷</span>
            </div>

            <div className="booking-timeline">
              <div className="timeline-step completed">
                <span>✓</span>
                <div>
                  <strong>Booking Created</strong>
                  <p>{booking.bookingDate}</p>
                </div>
              </div>

              <div className={`timeline-step ${booking.paid > 0 ? "completed" : ""}`}>
                <span>{booking.paid > 0 ? "✓" : "2"}</span>
                <div>
                  <strong>Payment {booking.paid > 0 ? "Received" : "Pending"}</strong>
                  <p>{booking.paymentStatus}</p>
                </div>
              </div>

              <div className={`timeline-step ${booking.status === "Confirmed" || booking.status === "Completed" ? "completed" : ""}`}>
                <span>3</span>
                <div>
                  <strong>Booking Confirmation</strong>
                  <p>{booking.status}</p>
                </div>
              </div>

              <div className={`timeline-step ${booking.status === "Completed" ? "completed" : ""}`}>
                <span>4</span>
                <div>
                  <strong>Trip Completed</strong>
                  <p>{booking.status === "Completed" ? "Journey completed" : "Awaiting travel"}</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        <aside className="booking-side-column">
          <section className="booking-panel payment-panel">
            <span className="panel-kicker">PAYMENT OVERVIEW</span>
            <h2>Payment Summary</h2>

            <div className="payment-row">
              <span>Package Amount</span>
              <strong>{money(booking.total)}</strong>
            </div>
            <div className="payment-row">
              <span>Amount Paid</span>
              <strong className="paid-amount">{money(booking.paid)}</strong>
            </div>
            <div className="payment-row">
              <span>Balance Due</span>
              <strong>{money(balance)}</strong>
            </div>

            <div className="payment-total">
              <span>Total Amount</span>
              <strong>{money(booking.total)}</strong>
            </div>

            <div className="payment-method">
              <span>PAYMENT METHOD</span>
              <strong>{booking.paymentMethod}</strong>
            </div>
            <div className="payment-method">
              <span>TRANSACTION ID</span>
              <strong>{booking.transaction}</strong>
            </div>

            <span className={`payment-status-label ${booking.paymentStatus.toLowerCase()}`}>
              {booking.paymentStatus}
            </span>
          </section>

          <section className="booking-panel support-panel">
            <span className="support-icon">✦</span>
            <h2>Need Assistance?</h2>
            <p>Our travel support team is here to help with your booking.</p>
            <Link to="/contact-us">Contact Support →</Link>
          </section>

          <section className="booking-help-card">
            <span>✧</span>
            <h3>Travel with confidence</h3>
            <p>Keep your booking reference handy while contacting our support team.</p>
          </section>
        </aside>

      </div>
    </div>
  );
}
