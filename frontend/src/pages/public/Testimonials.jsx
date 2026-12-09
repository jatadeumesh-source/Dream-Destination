
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./Testimonials.css";

const reviews = [
  {
    id: 1,
    name: "Aarav Sharma",
    location: "Mumbai, Maharashtra",
    destination: "Kerala",
    rating: 5,
    category: "Nature",
    date: "November 2026",
    review:
      "Kerala is truly a beautiful destination. The peaceful backwaters, greenery and scenic views made this trip memorable. The travel planning experience was simple and enjoyable.",
    initials: "AS"
  },
  {
    id: 2,
    name: "Priya Deshmukh",
    location: "Pune, Maharashtra",
    destination: "Goa",
    rating: 5,
    category: "Beach",
    date: "October 2026",
    review:
      "Goa is perfect for a relaxing holiday. The beaches, sunsets and local experiences make it a wonderful destination. I loved exploring the different travel options.",
    initials: "PD"
  },
  {
    id: 3,
    name: "Rohan Patel",
    location: "Ahmedabad, Gujarat",
    destination: "Manali",
    rating: 4,
    category: "Adventure",
    date: "September 2026",
    review:
      "The mountain landscapes and cool weather make Manali an amazing place to visit. It is a great destination for people who enjoy nature and adventure.",
    initials: "RP"
  },
  {
    id: 4,
    name: "Sneha Kulkarni",
    location: "Nashik, Maharashtra",
    destination: "Rajasthan",
    rating: 5,
    category: "Heritage",
    date: "August 2026",
    review:
      "Rajasthan offers a wonderful combination of history, architecture and culture. Exploring its magnificent forts and palaces was a memorable experience.",
    initials: "SK"
  },
  {
    id: 5,
    name: "Aditya Verma",
    location: "Delhi, India",
    destination: "Ladakh",
    rating: 5,
    category: "Adventure",
    date: "July 2026",
    review:
      "Ladakh has some of the most breathtaking landscapes. The mountains and beautiful lakes make it an unforgettable destination for adventure lovers.",
    initials: "AV"
  },
  {
    id: 6,
    name: "Meera Joshi",
    location: "Bengaluru, Karnataka",
    destination: "Andaman",
    rating: 4,
    category: "Beach",
    date: "June 2026",
    review:
      "The clear blue water, beautiful islands and peaceful atmosphere make Andaman a wonderful holiday destination. It is a great place to relax.",
    initials: "MJ"
  }
];

const filters = [
  "All Reviews",
  "Beach",
  "Nature",
  "Adventure",
  "Heritage"
];

function StarRating({ rating }) {
  return (
    <div
      className="testimonial-stars"
      aria-label={`${rating} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <span
          key={index}
          className={index < rating ? "star-filled" : "star-empty"}
        >
          ★
        </span>
      ))}
    </div>
  );
}

export default function Testimonials() {
  const [activeFilter, setActiveFilter] = useState("All Reviews");
  const [visibleCount, setVisibleCount] = useState(6);

  const filteredReviews = useMemo(() => {
    if (activeFilter === "All Reviews") return reviews;

    return reviews.filter(
      (review) => review.category === activeFilter
    );
  }, [activeFilter]);

  const displayedReviews = filteredReviews.slice(0, visibleCount);

  const handleFilter = (filter) => {
    setActiveFilter(filter);
    setVisibleCount(6);
  };

  return (
    <div className="testimonials-page">
      {/* HERO */}
      <section className="testimonials-hero">
        <div className="testimonials-hero-overlay"></div>

        <div className="testimonials-hero-content">
          <span className="testimonials-eyebrow">
            TRAVEL STORIES & EXPERIENCES
          </span>

          <h1>Words That Inspire Journeys</h1>

          <p>
            Discover travel inspiration through stories, experiences
            and feedback from our travel community.
          </p>

          <div className="testimonials-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Testimonials</span>
          </div>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="testimonials-intro">
        <span className="testimonials-label">TRAVELLER EXPERIENCES</span>

        <h2>Every Journey Has a Story</h2>

        <p>
          Explore experiences inspired by India's beautiful
          destinations, cultures and unforgettable landscapes.
        </p>
      </section>

      {/* REVIEW FILTERS */}
      <section className="testimonials-reviews-section">
        <div className="testimonials-filter-heading">
          <h3>Explore Travel Experiences</h3>
          <span>{filteredReviews.length} reviews</span>
        </div>

        <div className="testimonials-filters">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              className={activeFilter === filter ? "active" : ""}
              onClick={() => handleFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* REVIEW CARDS */}
        <div className="testimonials-grid">
          {displayedReviews.map((review) => (
            <article className="testimonial-card" key={review.id}>
              <div className="testimonial-card-top">
                <span className="testimonial-quote">“</span>
                <StarRating rating={review.rating} />
              </div>

              <span className="testimonial-destination">
                {review.destination}
              </span>

              <p className="testimonial-review-text">
                {review.review}
              </p>

              <div className="testimonial-card-divider"></div>

              <div className="testimonial-author">
                <div className="testimonial-avatar">
                  {review.initials}
                </div>

                <div className="testimonial-author-info">
                  <h4>{review.name}</h4>
                  <p>{review.location}</p>
                </div>

                <span className="testimonial-date">
                  {review.date}
                </span>
              </div>
            </article>
          ))}
        </div>

        {filteredReviews.length === 0 && (
          <div className="testimonials-empty">
            <h3>No Reviews Found</h3>
            <p>There are no reviews in this category yet.</p>
          </div>
        )}

        {visibleCount < filteredReviews.length && (
          <div className="testimonials-load-more">
            <button
              type="button"
              onClick={() => setVisibleCount((count) => count + 6)}
            >
              Load More Reviews
              <span> ↓</span>
            </button>
          </div>
        )}
      </section>

      {/* EXPERIENCE CTA */}
      <section className="testimonials-cta">
        <div className="testimonials-cta-overlay"></div>

        <div className="testimonials-cta-content">
          <span>YOUR STORY STARTS HERE</span>

          <h2>Ready to Create Your Own Travel Story?</h2>

          <p>
            Discover amazing destinations and start planning
            your next memorable Indian holiday.
          </p>

          <Link
            to="/destinations"
            className="testimonials-cta-link"
          >
            Explore Destinations <span>→</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
