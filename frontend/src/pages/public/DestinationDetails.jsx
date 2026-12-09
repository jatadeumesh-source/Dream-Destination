
import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import "./DestinationDetails.css";

const destinationDetails = {
  goa: {
    name: "Goa",
    state: "Goa, India",
    subtitle: "Where golden beaches meet unforgettable sunsets.",
    description:
      "Goa is known for its beautiful coastline, Portuguese heritage, lively markets and relaxed beach atmosphere. Discover charming villages, historic churches and memorable coastal experiences.",
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=2200&q=90",
    category: "Beach Escape",
    season: "November – February",
    duration: "4–6 Days",
    highlights: ["Baga Beach", "Fort Aguada", "Old Goa", "Dudhsagar Falls"],
    gallery: [
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=900&q=85",
    ],
  },
  manali: {
    name: "Manali",
    state: "Himachal Pradesh, India",
    subtitle: "A mountain escape filled with natural beauty.",
    description:
      "Manali offers breathtaking mountain scenery, beautiful valleys, riverside experiences and opportunities for adventure. It is an ideal destination for nature lovers and mountain explorers.",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=2200&q=90",
    category: "Mountain Retreat",
    season: "March – June",
    duration: "4–6 Days",
    highlights: ["Solang Valley", "Hadimba Temple", "Old Manali", "Rohtang region"],
    gallery: [
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=85",
    ],
  },
  jaipur: {
    name: "Jaipur",
    state: "Rajasthan, India",
    subtitle: "Discover the colours and grandeur of the Pink City.",
    description:
      "Jaipur brings together royal architecture, historic forts, traditional markets and the vibrant culture of Rajasthan. Explore its palaces and experience the city's remarkable heritage.",
    image: "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=2200&q=90",
    category: "Heritage Journey",
    season: "October – March",
    duration: "3–4 Days",
    highlights: ["Amber Fort", "Hawa Mahal", "City Palace", "Jantar Mantar"],
    gallery: [
      "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1603262110263-fb0112e7cc33?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=900&q=85",
    ],
  },
  kerala: {
    name: "Kerala",
    state: "Kerala, India",
    subtitle: "Find peace among backwaters and green landscapes.",
    description:
      "Kerala is famous for its peaceful backwaters, lush landscapes, hill stations and rich traditions. Discover a slower pace of travel surrounded by natural beauty.",
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=2200&q=90",
    category: "Nature & Wellness",
    season: "September – March",
    duration: "5–7 Days",
    highlights: ["Alleppey", "Munnar", "Kochi", "Thekkady"],
    gallery: [
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=85",
    ],
  },
};

export default function DestinationDetails() {
  const { slug } = useParams();
  const destination = destinationDetails[slug?.toLowerCase()];
  const [activeImage, setActiveImage] = useState(0);

  if (!destination) {
    return (
      <div className="destination-not-found">
        <span>DESTINATION NOT FOUND</span>
        <h1>We couldn't find this destination.</h1>
        <p>Please explore our available destinations.</p>
        <Link to="/destinations">Explore Destinations →</Link>
      </div>
    );
  }

  return (
    <div className="destination-details-page">
      <section
        className="destination-details-hero"
        style={{ backgroundImage: `url("${destination.image}")` }}
      >
        <div className="destination-details-overlay" />

        <div className="destination-details-hero-content">
          <div className="destination-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/destinations">Destinations</Link>
            <span>/</span>
            <span>{destination.name}</span>
          </div>

          <span className="destination-details-category">
            {destination.category}
          </span>

          <h1>{destination.name}</h1>
          <p>{destination.subtitle}</p>
          <span className="destination-details-location">⌖ {destination.state}</span>
        </div>
      </section>

      <section className="destination-overview">
        <div className="destination-details-container destination-overview-grid">
          <div className="destination-overview-text">
            <span className="destination-details-label">DISCOVER {destination.name.toUpperCase()}</span>
            <h2>A destination worth <em>experiencing.</em></h2>
            <p>{destination.description}</p>

            <div className="destination-facts">
              <div>
                <span>BEST TIME TO VISIT</span>
                <strong>{destination.season}</strong>
              </div>
              <div>
                <span>RECOMMENDED DURATION</span>
                <strong>{destination.duration}</strong>
              </div>
            </div>
          </div>

          <div className="destination-overview-image">
            <img src={destination.image} alt={destination.name} />
            <span>EXPERIENCE INCREDIBLE INDIA</span>
          </div>
        </div>
      </section>

      <section className="destination-highlights">
        <div className="destination-details-container">
          <div className="destination-details-heading">
            <span className="destination-details-label">DON'T MISS THESE PLACES</span>
            <h2>Highlights of {destination.name}.</h2>
            <p>Discover some of the memorable places this destination has to offer.</p>
          </div>

          <div className="destination-highlight-grid">
            {destination.highlights.map((place, index) => (
              <div className="destination-highlight-card" key={place}>
                <span>0{index + 1}</span>
                <h3>{place}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="destination-gallery-section">
        <div className="destination-details-container">
          <div className="destination-details-heading">
            <span className="destination-details-label">A GLIMPSE OF THE JOURNEY</span>
            <h2>Explore the beauty.</h2>
          </div>

          <div className="destination-gallery">
            <div className="destination-gallery-main">
              <img
                src={destination.gallery[activeImage]}
                alt={`${destination.name} view ${activeImage + 1}`}
              />
            </div>

            <div className="destination-gallery-thumbnails">
              {destination.gallery.map((image, index) => (
                <button
                  type="button"
                  key={image}
                  className={activeImage === index ? "active" : ""}
                  onClick={() => setActiveImage(index)}
                  aria-label={`Show image ${index + 1}`}
                >
                  <img src={image} alt={`${destination.name} thumbnail ${index + 1}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="destination-details-cta">
        <div className="destination-details-container">
          <span className="destination-details-label">MAKE IT YOUR JOURNEY</span>
          <h2>Ready to experience {destination.name}?</h2>
          <p>Explore travel packages and start planning your next adventure.</p>
          <Link to="/tour-packages">Explore Tour Packages →</Link>
        </div>
      </section>
    </div>
  );
}
