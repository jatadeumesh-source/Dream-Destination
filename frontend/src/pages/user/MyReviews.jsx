
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./MyReviews.css";

const initialReviews = [
  {
    id: 1,
    destination: "Goa Beach Escape",
    location: "Goa, India",
    date: "18 Nov 2026",
    rating: 5,
    title: "An unforgettable beach holiday!",
    comment:
      "The entire trip was wonderful. The beaches were beautiful, the hotel was comfortable and the arrangements were excellent. Highly recommended!",
    status: "Published",
    image:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=700&q=85",
    initials: "G",
  },
  {
    id: 2,
    destination: "Manali Mountain Retreat",
    location: "Manali, Himachal Pradesh",
    date: "10 Oct 2026",
    rating: 4,
    title: "Beautiful mountains and great experience",
    comment:
      "Manali was breathtaking. The itinerary was well planned and the hotel staff were helpful. A little more free time would have made it perfect.",
    status: "Published",
    image:
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=700&q=85",
    initials: "M",
  },
  {
    id: 3,
    destination: "Royal Jaipur Heritage Tour",
    location: "Jaipur, Rajasthan",
    date: "22 Sep 2026",
    rating: 5,
    title: "A wonderful cultural experience",
    comment:
      "Loved exploring the forts, palaces and local markets. The guide was knowledgeable and the overall experience was fantastic.",
    status: "Pending",
    image:
      "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=700&q=85",
    initials: "J",
  },
];

const destinations = [
  "Goa Beach Escape",
  "Manali Mountain Retreat",
  "Royal Jaipur Heritage Tour",
  "Kerala Backwater Experience",
  "Ladakh Adventure",
  "Udaipur Royal Getaway",
  "Other",
];

function Stars({ rating, interactive = false, onChange }) {
  return (
    <div className="review-stars" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          type="button"
          key={star}
          className={`${star <= rating ? "star-filled" : "star-empty"} ${
            interactive ? "star-clickable" : ""
          }`}
          onClick={() => interactive && onChange(star)}
          disabled={!interactive}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default function MyReviews() {
  const [reviews, setReviews] = useState(initialReviews);
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    destination: "",
    rating: 5,
    title: "",
    comment: "",
  });
  const [formError, setFormError] = useState("");

  const publishedCount = reviews.filter(
    (review) => review.status === "Published"
  ).length;

  const pendingCount = reviews.filter(
    (review) => review.status === "Pending"
  ).length;

  const averageRating = reviews.length
    ? (
        reviews.reduce((total, review) => total + review.rating, 0) /
        reviews.length
      ).toFixed(1)
    : "0.0";

  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      const matchesFilter =
        activeFilter === "All" || review.status === activeFilter;

      const term = search.trim().toLowerCase();
      const matchesSearch =
        !term ||
        review.destination.toLowerCase().includes(term) ||
        review.title.toLowerCase().includes(term) ||
        review.comment.toLowerCase().includes(term) ||
        review.location.toLowerCase().includes(term);

      return matchesFilter && matchesSearch;
    });
  }, [reviews, activeFilter, search]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setFormError("");
  };

  const handleSubmitReview = (event) => {
    event.preventDefault();

    if (
      !formData.destination ||
      !formData.title.trim() ||
      !formData.comment.trim()
    ) {
      setFormError("Please complete all fields before submitting your review.");
      return;
    }

    if (formData.title.trim().length < 5) {
      setFormError("Review title must contain at least 5 characters.");
      return;
    }

    if (formData.comment.trim().length < 20) {
      setFormError("Please write at least 20 characters in your review.");
      return;
    }

    const newReview = {
      id: Date.now(),
      destination: formData.destination,
      location: "India",
      date: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      rating: Number(formData.rating),
      title: formData.title.trim(),
      comment: formData.comment.trim(),
      status: "Pending",
      image:
        "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=700&q=85",
      initials: formData.destination.charAt(0).toUpperCase(),
    };

    setReviews((current) => [newReview, ...current]);
    setActiveFilter("All");
    setSearch("");
    setFormData({
      destination: "",
      rating: 5,
      title: "",
      comment: "",
    });
    setFormError("");
    setShowForm(false);
  };

  const deleteReview = (id) => {
    setReviews((current) => current.filter((review) => review.id !== id));
  };

  return (
    <div className="my-reviews-page">
      <section className="my-reviews-hero">
        <div className="my-reviews-hero-inner">
          <div className="my-reviews-breadcrumb">
            <Link to="/user/dashboard">Dashboard</Link>
            <span>/</span>
            <span>My Reviews</span>
          </div>

          <div className="my-reviews-hero-row">
            <div>
              <span className="my-reviews-eyebrow">
                SHARE YOUR TRAVEL STORIES
              </span>
              <h1>My Reviews</h1>
              <p>
                Your experiences inspire other travellers. Share your
                memories and help them plan better journeys.
              </p>
            </div>

            <div className="my-reviews-hero-icon">⭐</div>
          </div>
        </div>
      </section>

      <main className="my-reviews-container">
        <section className="my-reviews-stats">
          <div className="my-review-stat-card">
            <div className="my-review-stat-icon">📝</div>
            <div>
              <span>Total Reviews</span>
              <h3>{reviews.length}</h3>
            </div>
          </div>

          <div className="my-review-stat-card">
            <div className="my-review-stat-icon published-stat">✓</div>
            <div>
              <span>Published</span>
              <h3>{publishedCount}</h3>
            </div>
          </div>

          <div className="my-review-stat-card">
            <div className="my-review-stat-icon pending-stat">⌛</div>
            <div>
              <span>Pending Approval</span>
              <h3>{pendingCount}</h3>
            </div>
          </div>

          <div className="my-review-stat-card">
            <div className="my-review-stat-icon rating-stat">★</div>
            <div>
              <span>Average Rating</span>
              <h3>{averageRating}/5</h3>
            </div>
          </div>
        </section>

        <section className="my-reviews-main-panel">
          <div className="my-reviews-panel-header">
            <div>
              <h2>Your Travel Experiences</h2>
              <p>Manage and view the reviews you have submitted.</p>
            </div>

            <button
              className="write-review-btn"
              onClick={() => setShowForm((current) => !current)}
            >
              <span>＋</span> Write a Review
            </button>
          </div>

          {showForm && (
            <form className="write-review-form" onSubmit={handleSubmitReview}>
              <div className="write-review-form-heading">
                <div>
                  <span>YOUR EXPERIENCE MATTERS</span>
                  <h3>Write Your Review</h3>
                  <p>Tell us about your travel experience.</p>
                </div>
                <button
                  type="button"
                  className="review-close-btn"
                  onClick={() => {
                    setShowForm(false);
                    setFormError("");
                  }}
                  aria-label="Close review form"
                >
                  ×
                </button>
              </div>

              <div className="review-form-grid">
                <div className="review-form-field">
                  <label htmlFor="review-destination">
                    Destination / Package *
                  </label>
                  <select
                    id="review-destination"
                    name="destination"
                    value={formData.destination}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select your destination</option>
                    {destinations.map((destination) => (
                      <option key={destination} value={destination}>
                        {destination}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="review-form-field">
                  <label>Your Rating *</label>
                  <div className="review-form-rating">
                    <Stars
                      rating={formData.rating}
                      interactive
                      onChange={(rating) =>
                        setFormData((current) => ({ ...current, rating }))
                      }
                    />
                    <span>{formData.rating} out of 5</span>
                  </div>
                </div>

                <div className="review-form-field full-field">
                  <label htmlFor="review-title">Review Title *</label>
                  <input
                    id="review-title"
                    type="text"
                    name="title"
                    placeholder="Give your experience a title"
                    value={formData.title}
                    onChange={handleInputChange}
                    maxLength={80}
                    required
                  />
                </div>

                <div className="review-form-field full-field">
                  <label htmlFor="review-comment">Your Experience *</label>
                  <textarea
                    id="review-comment"
                    name="comment"
                    placeholder="Tell other travellers what you enjoyed about your trip..."
                    value={formData.comment}
                    onChange={handleInputChange}
                    rows={5}
                    maxLength={1000}
                    required
                  />
                  <span className="review-character-count">
                    {formData.comment.length}/1000 characters
                  </span>
                </div>
              </div>

              {formError && (
                <p className="review-form-error">{formError}</p>
              )}

              <div className="review-form-footer">
                <span>Your review will be marked as Pending for approval.</span>
                <button type="submit" className="submit-review-btn">
                  Submit Review →
                </button>
              </div>
            </form>
          )}

          <div className="my-reviews-toolbar">
            <div className="my-review-filters">
              {["All", "Published", "Pending"].map((filter) => (
                <button
                  key={filter}
                  className={`my-review-filter ${
                    activeFilter === filter ? "active" : ""
                  }`}
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}
                  {filter === "All" && (
                    <span>{reviews.length}</span>
                  )}
                  {filter === "Published" && (
                    <span>{publishedCount}</span>
                  )}
                  {filter === "Pending" && (
                    <span>{pendingCount}</span>
                  )}
                </button>
              ))}
            </div>

            <div className="my-review-search">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search your reviews..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          <div className="my-reviews-list">
            {filteredReviews.length > 0 ? (
              filteredReviews.map((review) => (
                <article className="my-review-card" key={review.id}>
                  <img
                    className="my-review-image"
                    src={review.image}
                    alt={review.destination}
                  />

                  <div className="my-review-content">
                    <div className="my-review-topline">
                      <span className="my-review-destination">
                        {review.location}
                      </span>

                      <span
                        className={`my-review-status ${
                          review.status === "Published"
                            ? "status-published"
                            : "status-pending"
                        }`}
                      >
                        {review.status === "Published"
                          ? "✓ Published"
                          : "⌛ Pending"}
                      </span>
                    </div>

                    <h3>{review.destination}</h3>

                    <div className="my-review-rating-row">
                      <Stars rating={review.rating} />
                      <span>{review.rating}.0 / 5</span>
                    </div>

                    <h4>{review.title}</h4>
                    <p className="my-review-comment">{review.comment}</p>

                    <div className="my-review-bottom">
                      <span>Submitted on {review.date}</span>
                      <button
                        className="delete-my-review"
                        onClick={() => deleteReview(review.id)}
                      >
                        Delete review
                      </button>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="my-reviews-empty">
                <div>⭐</div>
                <h3>No reviews found</h3>
                <p>
                  {search
                    ? "Try searching with another keyword."
                    : "You haven't submitted any reviews in this category yet."}
                </p>
                <button
                  onClick={() => {
                    setActiveFilter("All");
                    setSearch("");
                  }}
                >
                  View all reviews
                </button>
              </div>
            )}
          </div>

          <div className="my-reviews-footer">
            Showing {filteredReviews.length} of {reviews.length} reviews
          </div>
        </section>

        <section className="review-guidelines">
          <div className="review-guidelines-icon">💡</div>
          <div>
            <h3>Help fellow travellers with honest reviews</h3>
            <p>
              Share genuine experiences, useful travel tips and helpful
              suggestions. New reviews are marked Pending until approved.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
