
import { useState } from "react";
import { Link } from "react-router-dom";
import "./HowItWorks.css";

const steps = [
  {
    number: "01",
    icon: "⌕",
    title: "Discover Your Destination",
    description:
      "Explore beautiful destinations across India. Discover beaches, mountains, heritage cities and nature escapes.",
    points: [
      "Explore destinations by category",
      "View destination details",
      "Discover travel inspiration"
    ]
  },
  {
    number: "02",
    icon: "✧",
    title: "Choose Your Travel Experience",
    description:
      "Find travel experiences and tour packages that match your interests, budget and travel preferences.",
    points: [
      "Explore available tour packages",
      "Compare package details",
      "Review inclusions and exclusions"
    ]
  },
  {
    number: "03",
    icon: "◇",
    title: "Customize Your Trip",
    description:
      "Organize your travel preferences and explore a journey that matches your plans.",
    points: [
      "Choose travel dates and duration",
      "Select your travel interests",
      "Explore AI trip planning features"
    ]
  },
  {
    number: "04",
    icon: "◎",
    title: "Review Your Travel Plan",
    description:
      "Go through your selected travel options and important journey details before proceeding.",
    points: [
      "Review your itinerary",
      "Check package information",
      "Confirm your travel requirements"
    ]
  },
  {
    number: "05",
    icon: "▣",
    title: "Complete Your Booking",
    description:
      "Proceed through the booking process by providing the required traveller and journey information.",
    points: [
      "Enter traveller information",
      "Review booking details",
      "Proceed to the payment step"
    ]
  },
  {
    number: "06",
    icon: "♡",
    title: "Get Ready to Travel",
    description:
      "Prepare for your upcoming journey with the important information related to your travel plan.",
    points: [
      "Review your booking information",
      "Prepare your travel essentials",
      "Get ready for your experience"
    ]
  }
];

const tools = [
  {
    icon: "✧",
    title: "AI Trip Planner",
    description:
      "Explore the possibility of creating personalized travel itineraries based on your preferences.",
    link: "/ai-trip-planner",
    linkText: "Explore AI Trip Planner"
  },
  {
    icon: "◎",
    title: "Travel Tools",
    description:
      "Access useful travel planning tools such as weather, currency and local time information.",
    link: "/travel-tools",
    linkText: "Explore Travel Tools"
  },
  {
    icon: "⌖",
    title: "Explore Destinations",
    description:
      "Discover travel destinations and find inspiration for your next journey across India.",
    link: "/destinations",
    linkText: "Discover Destinations"
  }
];

const faqs = [
  {
    question: "How do I start planning my trip?",
    answer:
      "Start by exploring destinations across India. Choose a destination or tour package, review its details and continue with your travel planning."
  },
  {
    question: "Can I explore destinations before booking?",
    answer:
      "Yes. You can browse destinations, read their descriptions and explore available travel packages before deciding on your journey."
  },
  {
    question: "What is the AI Trip Planner?",
    answer:
      "The planned AI Trip Planner is intended to help travellers explore personalized itinerary suggestions based on destination, budget, duration and interests."
  },
  {
    question: "Can I use travel planning tools?",
    answer:
      "The platform is designed to include useful tools such as weather information, currency conversion, local time and route planning."
  },
  {
    question: "How can I contact Dream Destination?",
    answer:
      "You can visit the Contact Us page and use the enquiry form to share your travel-related questions."
  }
];

export default function HowItWorks() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="how-it-works-page">

      {/* HERO */}
      <section className="hiw-hero">
        <div className="hiw-hero-overlay"></div>

        <div className="hiw-hero-content">
          <span className="hiw-eyebrow">YOUR JOURNEY STARTS HERE</span>

          <h1>How Dream Destination Works</h1>

          <p>
            From discovering beautiful destinations to planning your
            next adventure, explore how simple your travel planning
            journey can be.
          </p>

          <div className="hiw-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>How It Works</span>
          </div>

          <Link to="/destinations" className="hiw-hero-button">
            Start Exploring <span>→</span>
          </Link>
        </div>
      </section>

      {/* INTRO */}
      <section className="hiw-intro">
        <span className="hiw-label">SIMPLE. SMART. CONVENIENT.</span>

        <h2>Your Dream Journey in a Few Simple Steps</h2>

        <p>
          Planning a trip should be exciting, not complicated.
          Dream Destination brings destination discovery, package
          exploration and travel planning together in one place.
        </p>
      </section>

      {/* PROCESS OVERVIEW */}
      <section className="hiw-overview">
        <div className="hiw-overview-item">
          <span>01</span>
          <div>
            <h3>Discover</h3>
            <p>Find places you would love to explore.</p>
          </div>
        </div>

        <div className="hiw-overview-arrow">→</div>

        <div className="hiw-overview-item">
          <span>02</span>
          <div>
            <h3>Choose</h3>
            <p>Explore packages and experiences.</p>
          </div>
        </div>

        <div className="hiw-overview-arrow">→</div>

        <div className="hiw-overview-item">
          <span>03</span>
          <div>
            <h3>Customize</h3>
            <p>Organize your travel preferences.</p>
          </div>
        </div>

        <div className="hiw-overview-arrow">→</div>

        <div className="hiw-overview-item">
          <span>04</span>
          <div>
            <h3>Experience</h3>
            <p>Get ready for your next adventure.</p>
          </div>
        </div>
      </section>

      {/* DETAILED STEPS */}
      <section className="hiw-steps-section">
        <div className="hiw-section-heading">
          <span className="hiw-label">THE PROCESS</span>
          <h2>Your Travel Planning Journey</h2>
          <p>
            Follow these steps to understand how to plan your
            next travel experience with our platform.
          </p>
        </div>

        <div className="hiw-steps-list">
          {steps.map((step, index) => (
            <article
              className={`hiw-step-card ${index % 2 !== 0 ? "reverse" : ""}`}
              key={step.number}
            >
              <div className="hiw-step-visual">
                <div className="hiw-step-icon">{step.icon}</div>
                <span>{step.number}</span>
              </div>

              <div className="hiw-step-content">
                <span className="hiw-step-small-number">
                  STEP {step.number}
                </span>

                <h3>{step.title}</h3>

                <p>{step.description}</p>

                <ul>
                  {step.points.map((point) => (
                    <li key={point}>
                      <span>✓</span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* SMART TOOLS */}
      <section className="hiw-tools-section">
        <div className="hiw-section-heading">
          <span className="hiw-label">PLAN SMARTER</span>
          <h2>Tools That Make Planning Easier</h2>
          <p>
            Explore the tools and features planned to support
            your travel planning experience.
          </p>
        </div>

        <div className="hiw-tools-grid">
          {tools.map((tool) => (
            <article className="hiw-tool-card" key={tool.title}>
              <div className="hiw-tool-icon">{tool.icon}</div>

              <h3>{tool.title}</h3>

              <p>{tool.description}</p>

              <Link to={tool.link}>
                {tool.linkText} →
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* TRAVEL EXPERIENCE */}
      <section className="hiw-experience">
        <div className="hiw-experience-image">
          <img
            src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85"
            alt="Beautiful mountain travel destination"
          />
        </div>

        <div className="hiw-experience-content">
          <span className="hiw-label">MADE FOR EXPLORERS</span>

          <h2>Every Great Journey Begins With a Good Plan</h2>

          <p>
            Whether you dream of exploring the Himalayas, relaxing
            beside the sea or discovering India's rich heritage,
            start your journey with the right information and
            travel inspiration.
          </p>

          <Link to="/tour-packages" className="hiw-dark-button">
            Explore Tour Packages →
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="hiw-faq-section">
        <div className="hiw-section-heading">
          <span className="hiw-label">NEED HELP?</span>
          <h2>Frequently Asked Questions</h2>
          <p>
            Find answers to common questions about the travel
            planning process.
          </p>
        </div>

        <div className="hiw-faq-list">
          {faqs.map((faq, index) => (
            <div
              className={`hiw-faq-item ${openFaq === index ? "active" : ""}`}
              key={faq.question}
            >
              <button
                type="button"
                onClick={() =>
                  setOpenFaq(openFaq === index ? -1 : index)
                }
                aria-expanded={openFaq === index}
              >
                <span>{faq.question}</span>
                <span className="hiw-faq-icon">
                  {openFaq === index ? "−" : "+"}
                </span>
              </button>

              {openFaq === index && (
                <div className="hiw-faq-answer">
                  <p>{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="hiw-faq-contact">
          Still have questions?
          <Link to="/contact-us"> Contact our team →</Link>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="hiw-cta">
        <div className="hiw-cta-overlay"></div>

        <div className="hiw-cta-content">
          <span>DISCOVER. PLAN. EXPERIENCE.</span>

          <h2>Your Next Adventure Is Waiting</h2>

          <p>
            Explore India's beautiful destinations and start
            planning a journey worth remembering.
          </p>

          <div className="hiw-cta-actions">
            <Link to="/destinations" className="hiw-cta-primary">
              Explore India →
            </Link>

            <Link to="/contact-us" className="hiw-cta-secondary">
              Get in Touch
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
