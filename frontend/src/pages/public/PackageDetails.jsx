
import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import "./PackageDetails.css";

const packageData = {
  "royal-rajasthan-escape": {
    title: "Royal Rajasthan Escape",
    location: "Jaipur · Jodhpur · Udaipur",
    duration: "7 Days / 6 Nights",
    category: "Heritage Journey",
    price: 24999,
    image: "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=2000&q=90",
    description: "Discover Rajasthan's royal heritage through magnificent palaces, historic forts, colourful markets and traditional experiences.",
    highlights: ["Amber Fort", "Hawa Mahal", "Mehrangarh Fort", "City Palace Udaipur"],
    itinerary: [
      ["Day 1", "Arrival in Jaipur", "Arrive in Jaipur, check in to your hotel and enjoy the evening at leisure."],
      ["Day 2", "Explore Jaipur", "Visit Amber Fort, Hawa Mahal and the beautiful heritage streets."],
      ["Day 3", "Jaipur to Jodhpur", "Travel to Jodhpur and explore the historic Blue City."],
      ["Day 4", "Discover Jodhpur", "Explore Mehrangarh Fort and the old city markets."],
      ["Day 5", "Jodhpur to Udaipur", "Enjoy a scenic journey towards the City of Lakes."],
      ["Day 6", "Explore Udaipur", "Visit City Palace and enjoy the beautiful lakeside atmosphere."],
      ["Day 7", "Departure", "Enjoy breakfast and depart with wonderful memories."]
    ],
    inclusions: ["Accommodation as per package plan", "Daily breakfast", "Transfers as per itinerary", "Sightseeing mentioned in itinerary"],
    exclusions: ["Airfare or train tickets", "Personal expenses", "Meals not mentioned", "Optional activities"]
  },
  "himachal-mountain-retreat": {
    title: "Himachal Mountain Retreat",
    location: "Shimla · Manali",
    duration: "6 Days / 5 Nights",
    category: "Mountain Adventure",
    price: 18999,
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=2000&q=90",
    description: "Escape into the Himalayas with beautiful mountain views, peaceful valleys and memorable hill-station experiences.",
    highlights: ["Shimla Mall Road", "Kufri", "Solang Valley", "Hadimba Temple"],
    itinerary: [
      ["Day 1", "Arrival in Shimla", "Arrive and relax at your hotel."],
      ["Day 2", "Shimla Sightseeing", "Explore Mall Road and nearby attractions."],
      ["Day 3", "Shimla to Manali", "Enjoy a scenic drive through the mountains."],
      ["Day 4", "Explore Manali", "Visit Hadimba Temple and Old Manali."],
      ["Day 5", "Solang Valley", "Enjoy mountain scenery and optional adventure activities."],
      ["Day 6", "Departure", "Check out and depart."]
    ],
    inclusions: ["Hotel accommodation", "Daily breakfast", "Transfers as per itinerary", "Sightseeing mentioned in itinerary"],
    exclusions: ["Travel to starting point", "Personal expenses", "Adventure activity charges", "Meals not mentioned"]
  },
  "kerala-serenity": {
    title: "Kerala Serenity",
    location: "Munnar · Alleppey · Kochi",
    duration: "6 Days / 5 Nights",
    category: "Nature Escape",
    price: 21999,
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=2000&q=90",
    description: "Experience Kerala's peaceful backwaters, green tea gardens, beautiful landscapes and traditional hospitality.",
    highlights: ["Munnar Tea Gardens", "Alleppey Backwaters", "Fort Kochi", "Scenic Landscapes"],
    itinerary: [
      ["Day 1", "Arrival in Kochi", "Arrive and explore the city."],
      ["Day 2", "Kochi to Munnar", "Travel through scenic landscapes to Munnar."],
      ["Day 3", "Explore Munnar", "Discover tea gardens and viewpoints."],
      ["Day 4", "Munnar to Alleppey", "Travel to Alleppey and enjoy the backwater region."],
      ["Day 5", "Alleppey Experience", "Enjoy a relaxing day around the backwaters."],
      ["Day 6", "Departure", "Return towards Kochi for departure."]
    ],
    inclusions: ["Accommodation", "Daily breakfast", "Transfers as per itinerary", "Sightseeing mentioned in itinerary"],
    exclusions: ["Airfare or train tickets", "Personal expenses", "Optional boat activities", "Meals not mentioned"]
  },
  "goa-coastal-holiday": {
    title: "Goa Coastal Holiday",
    location: "North Goa · South Goa",
    duration: "4 Days / 3 Nights",
    category: "Beach Escape",
    price: 14999,
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=2000&q=90",
    description: "Enjoy a refreshing coastal holiday with beautiful beaches, local culture and relaxed seaside experiences.",
    highlights: ["Baga Beach", "Fort Aguada", "Old Goa", "South Goa Beaches"],
    itinerary: [
      ["Day 1", "Arrival in Goa", "Arrive, check in and relax by the coast."],
      ["Day 2", "North Goa", "Explore popular beaches and Fort Aguada."],
      ["Day 3", "South Goa", "Discover quieter beaches and historic places."],
      ["Day 4", "Departure", "Enjoy breakfast and depart."]
    ],
    inclusions: ["Hotel accommodation", "Daily breakfast", "Transfers as per itinerary", "Sightseeing mentioned in itinerary"],
    exclusions: ["Airfare or train tickets", "Personal expenses", "Water sports", "Meals not mentioned"]
  },
  "ladakh-adventure-trail": {
    title: "Ladakh Adventure Trail",
    location: "Leh · Nubra Valley · Pangong",
    duration: "8 Days / 7 Nights",
    category: "Adventure",
    price: 32999,
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=2000&q=90",
    description: "Discover Ladakh's dramatic mountain scenery, unique landscapes and unforgettable high-altitude experiences.",
    highlights: ["Leh Palace", "Nubra Valley", "Pangong Lake", "Mountain Passes"],
    itinerary: [
      ["Day 1", "Arrival in Leh", "Arrive and rest for acclimatisation."],
      ["Day 2", "Explore Leh", "Discover local attractions around Leh."],
      ["Day 3", "Leh to Nubra", "Travel towards Nubra Valley."],
      ["Day 4", "Explore Nubra", "Discover the valley and its landscapes."],
      ["Day 5", "Nubra to Pangong", "Travel to the beautiful Pangong region."],
      ["Day 6", "Pangong to Leh", "Return towards Leh."],
      ["Day 7", "Leh at Leisure", "Enjoy a relaxed day in Leh."],
      ["Day 8", "Departure", "Depart from Leh."]
    ],
    inclusions: ["Accommodation", "Breakfast", "Transfers as per itinerary", "Sightseeing mentioned in itinerary"],
    exclusions: ["Flights", "Personal expenses", "Optional activities", "Meals not mentioned"]
  },
  "andaman-island-discovery": {
    title: "Andaman Island Discovery",
    location: "Port Blair · Havelock",
    duration: "5 Days / 4 Nights",
    category: "Island Escape",
    price: 27999,
    image: "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=2000&q=90",
    description: "Discover tropical island beauty, clear waters and relaxing coastal experiences in the Andaman Islands.",
    highlights: ["Cellular Jail", "Havelock Island", "Radhanagar Beach", "Island Views"],
    itinerary: [
      ["Day 1", "Arrival in Port Blair", "Arrive and explore nearby attractions."],
      ["Day 2", "Port Blair to Havelock", "Travel to Havelock Island."],
      ["Day 3", "Explore Havelock", "Discover beautiful beaches and island scenery."],
      ["Day 4", "Return to Port Blair", "Travel back and enjoy the evening."],
      ["Day 5", "Departure", "Depart from Port Blair."]
    ],
    inclusions: ["Accommodation", "Daily breakfast", "Transfers as per itinerary", "Sightseeing mentioned in itinerary"],
    exclusions: ["Flights", "Personal expenses", "Optional water activities", "Meals not mentioned"]
  }
};

export default function PackageDetails() {
  const { slug } = useParams();
  const item = packageData[slug];
  const [expandedDay, setExpandedDay] = useState(0);

  if (!item) {
    return (
      <div className="package-not-found">
        <span>PACKAGE NOT FOUND</span>
        <h1>This journey is not available.</h1>
        <p>Please explore our available tour packages.</p>
        <Link to="/tour-packages">Explore Tour Packages →</Link>
      </div>
    );
  }

  const bookingPackage = { slug, title: item.title, price: item.price, duration: item.duration, location: item.location };
  const bookingSearch = new URLSearchParams({ package: slug, title: item.title, price: String(item.price), duration: item.duration, location: item.location }).toString();
  const bookingDestination = { pathname: "/booking/request", search: `?${bookingSearch}` };

  return (
    <div className="package-details-page">
      <section
        className="package-details-hero"
        style={{ backgroundImage: `url("${item.image}")` }}
      >
        <div className="package-details-shade" />
        <div className="package-details-container package-details-hero-content">
          <div className="package-details-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/tour-packages">Tour Packages</Link>
            <span>/</span>
            <span>{item.title}</span>
          </div>

          <span className="package-details-category">{item.category}</span>
          <h1>{item.title}</h1>
          <p>{item.location}</p>
          <span className="package-details-duration">◷ {item.duration}</span>
        </div>
      </section>

      <section className="package-details-overview">
        <div className="package-details-container package-overview-grid">
          <div>
            <span className="package-details-label">ABOUT THIS JOURNEY</span>
            <h2>A journey filled with <em>memories.</em></h2>
            <p className="package-overview-description">{item.description}</p>

            <div className="package-highlights">
              <h3>Journey Highlights</h3>
              {item.highlights.map((highlight) => (
                <div key={highlight}>
                  <span>✦</span>
                  {highlight}
                </div>
              ))}
            </div>
          </div>

          <aside className="package-price-card">
            <span>YOUR JOURNEY STARTS FROM</span>
            <strong>₹{item.price.toLocaleString("en-IN")}</strong>
            <small>Per person · Indicative package price</small>
            <div className="package-price-divider" />
            <p>Duration <b>{item.duration}</b></p>
            <p>Destinations <b>{item.location}</b></p>
            <Link className="package-book-now" to={bookingDestination} state={{ bookingPackage }}>Book this journey →</Link>
            <Link to="/travel-enquiry">Enquire About This Package →</Link>
            <small className="package-price-note">
              Final price and availability will be confirmed by our travel team.
            </small>
          </aside>
        </div>
      </section>

      <section className="package-itinerary-section">
        <div className="package-details-container">
          <div className="package-details-section-heading">
            <span className="package-details-label">YOUR TRAVEL PLAN</span>
            <h2>Journey itinerary.</h2>
            <p>Explore the day-by-day plan for this travel experience.</p>
          </div>

          <div className="package-itinerary-list">
            {item.itinerary.map(([day, title, description], index) => (
              <article
                className={`package-itinerary-item ${expandedDay === index ? "expanded" : ""}`}
                key={day}
              >
                <button
                  type="button"
                  onClick={() => setExpandedDay(expandedDay === index ? -1 : index)}
                  aria-expanded={expandedDay === index}
                >
                  <span className="package-day-number">{day}</span>
                  <strong>{title}</strong>
                  <span className="package-itinerary-toggle">
                    {expandedDay === index ? "−" : "+"}
                  </span>
                </button>

                {expandedDay === index && (
                  <p>{description}</p>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="package-inclusions-section">
        <div className="package-details-container package-inclusions-grid">
          <div>
            <span className="package-details-label">WHAT'S INCLUDED</span>
            <h2>Included in your journey.</h2>
            {item.inclusions.map((entry) => (
              <p className="package-inclusion-item" key={entry}>
                <span>✓</span> {entry}
              </p>
            ))}
          </div>

          <div>
            <span className="package-details-label">PLEASE NOTE</span>
            <h2>Not included.</h2>
            {item.exclusions.map((entry) => (
              <p className="package-exclusion-item" key={entry}>
                <span>–</span> {entry}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section className="package-details-cta">
        <div className="package-details-container">
          <span>LET'S PLAN SOMETHING BEAUTIFUL</span>
          <h2>Your dream journey is closer than you think.</h2>
          <p>Contact our team to enquire about this package.</p>
          <Link className="package-book-now" to={bookingDestination} state={{ bookingPackage }}>Book this journey →</Link>
          <Link to="/travel-enquiry">Send Travel Enquiry →</Link>
        </div>
      </section>
    </div>
  );
}
