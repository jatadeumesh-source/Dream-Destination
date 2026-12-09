
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./FAQ.css";

const faqData = [
  {
    category: "General",
    question: "What is Dream Destination?",
    answer:
      "Dream Destination is an AI-powered travel planning platform focused on helping travellers explore India, discover destinations and plan memorable trips."
  },
  {
    category: "General",
    question: "Do you provide travel packages across India?",
    answer:
      "Yes. Dream Destination is designed to offer travel packages covering different destinations across India, including beaches, mountains, heritage locations and adventure destinations."
  },
  {
    category: "General",
    question: "Can I customise my travel experience?",
    answer:
      "Yes. You can explore available packages and use the AI Trip Planner to create a travel plan based on your destination, budget, duration and interests."
  },
  {
    category: "Packages",
    question: "How can I explore tour packages?",
    answer:
      "Visit the Tour Packages section to explore available packages. You can search packages, browse categories and open individual package pages to view their details."
  },
  {
    category: "Packages",
    question: "What information is available on a package page?",
    answer:
      "Package pages are designed to display trip highlights, itinerary, duration, estimated price, inclusions and exclusions so you can understand the package before making an enquiry."
  },
  {
    category: "Packages",
    question: "Can I enquire about a customised package?",
    answer:
      "Yes. You can submit a travel enquiry with your requirements. The enquiry submission will be connected to the backend when the enquiry API is implemented."
  },
  {
    category: "Booking",
    question: "How can I book a tour package?",
    answer:
      "Explore a package, review its details and proceed through the booking or enquiry process when the booking functionality becomes available."
  },
  {
    category: "Booking",
    question: "Can I modify my travel dates?",
    answer:
      "Date modification will depend on package availability and the applicable booking conditions. Contact the travel team with your booking details for assistance."
  },
  {
    category: "Booking",
    question: "Will I receive booking confirmation?",
    answer:
      "The planned booking system will provide confirmation after a booking is successfully completed. Confirmation details will be available through the booking system."
  },
  {
    category: "Payments",
    question: "Which payment methods will be supported?",
    answer:
      "The platform is planned to support secure online payments through the Razorpay payment gateway. Available payment methods will be displayed during checkout after integration."
  },
  {
    category: "Payments",
    question: "Is online payment secure?",
    answer:
      "The project is planned to use a trusted payment gateway for processing online payments. Payment gateway integration and security testing will be completed before live transactions are enabled."
  },
  {
    category: "AI & Tools",
    question: "What is the AI Trip Planner?",
    answer:
      "The AI Trip Planner is designed to generate personalised travel suggestions based on your destination preferences, budget, travel duration and interests."
  },
  {
    category: "AI & Tools",
    question: "What is the AI Travel Assistant?",
    answer:
      "The AI Travel Assistant is planned as a conversational helper that can answer travel-related questions and guide users while planning their journeys."
  },
  {
    category: "AI & Tools",
    question: "Which travel tools will be available?",
    answer:
      "Planned travel tools include weather information, currency conversion, local time information and map-based route planning."
  }
];

const categories = [
  "All",
  "General",
  "Packages",
  "Booking",
  "Payments",
  "AI & Tools"
];

export default function FAQ() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [openIndex, setOpenIndex] = useState(0);

  const filteredFAQs = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return faqData.filter((faq) => {
      const matchesCategory =
        activeCategory === "All" || faq.category === activeCategory;

      const matchesSearch =
        !searchText ||
        faq.question.toLowerCase().includes(searchText) ||
        faq.answer.toLowerCase().includes(searchText) ||
        faq.category.toLowerCase().includes(searchText);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    setOpenIndex(0);
  };

  return (
    <div className="faq-page">
      {/* Hero Section */}
      <section className="faq-hero">
        <div className="faq-hero-overlay"></div>

        <div className="faq-hero-content">
          <span className="faq-eyebrow">WE ARE HERE TO HELP</span>
          <h1>Frequently Asked Questions</h1>
          <p>
            Everything you need to know about planning your next
            unforgettable journey with Dream Destination.
          </p>

          <div className="faq-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>FAQs</span>
          </div>
        </div>
      </section>

      {/* FAQ Content */}
      <section className="faq-section">
        <div className="faq-heading">
          <span className="faq-section-label">HELP CENTER</span>
          <h2>How Can We Help You?</h2>
          <p>
            Find answers to common questions about destinations,
            packages, bookings and our travel planning tools.
          </p>
        </div>

        {/* Search */}
        <div className="faq-search">
          <span className="faq-search-icon">⌕</span>
          <input
            type="text"
            placeholder="Search your question here..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setOpenIndex(0);
            }}
          />

          {search && (
            <button
              type="button"
              className="faq-clear"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        {/* Categories */}
        <div className="faq-categories">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={
                activeCategory === category ? "active" : ""
              }
              onClick={() => handleCategoryChange(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Questions */}
        <div className="faq-list">
          {filteredFAQs.length > 0 ? (
            filteredFAQs.map((faq, index) => (
              <div
                className={`faq-item ${
                  openIndex === index ? "faq-item-open" : ""
                }`}
                key={faq.question}
              >
                <button
                  type="button"
                  className="faq-question"
                  onClick={() =>
                    setOpenIndex(openIndex === index ? -1 : index)
                  }
                  aria-expanded={openIndex === index}
                >
                  <span className="faq-question-text">
                    <span className="faq-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {faq.question}
                  </span>

                  <span className="faq-toggle">
                    {openIndex === index ? "−" : "+"}
                  </span>
                </button>

                {openIndex === index && (
                  <div className="faq-answer">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="faq-empty">
              <div className="faq-empty-icon">?</div>
              <h3>No Questions Found</h3>
              <p>
                We couldn't find any questions matching your search.
                Try another keyword or select a different category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveCategory("All");
                  setOpenIndex(0);
                }}
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Contact CTA */}
      <section className="faq-contact">
        <div className="faq-contact-content">
          <span>STILL HAVE QUESTIONS?</span>
          <h2>Can't Find Your Answer?</h2>
          <p>
            Our travel enquiry page is the place to share your
            questions and travel requirements.
          </p>
          <Link to="/contact-us" className="faq-contact-link">
            Contact Us <span>→</span>
          </Link>
        </div>
        <div className="faq-contact-decoration">?</div>
      </section>
    </div>
  );
}
