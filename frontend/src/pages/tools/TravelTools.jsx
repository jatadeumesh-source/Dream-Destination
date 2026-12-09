
import { Link } from "react-router-dom";
import "./TravelTools.css";

const tools = [
  {
    icon: "🌤️",
    title: "Weather Forecast",
    description:
      "Check current weather and forecast conditions before planning your journey.",
    path: "/weather",
    label: "Check Weather",
    color: "weather",
  },
  {
    icon: "💱",
    title: "Currency Converter",
    description:
      "Convert Indian Rupees and other currencies to estimate your travel expenses.",
    path: "/currency-converter",
    label: "Convert Currency",
    color: "currency",
  },
  {
    icon: "🕒",
    title: "Local Time",
    description:
      "Explore local time zones and check the current time at your destination.",
    path: "/local-time",
    label: "Check Local Time",
    color: "time",
  },
  {
    icon: "🗺️",
    title: "Route Planner",
    description:
      "Plan your journey, explore routes and find directions between destinations.",
    path: "/route-planner",
    label: "Plan Route",
    color: "route",
  },
  {
    icon: "📍",
    title: "Distance Calculator",
    description:
      "Calculate the distance between two destinations for better trip planning.",
    path: "/distance-calculator",
    label: "Calculate Distance",
    color: "distance",
  },
  {
    icon: "🎒",
    title: "Travel Checklist",
    description:
      "Prepare your packing list and organize everything before your trip.",
    path: "/travel-checklist",
    label: "Open Checklist",
    color: "checklist",
  },
];

export default function TravelTools() {
  return (
    <div className="travel-tools-page">

      {/* Hero Section */}
      <section className="travel-tools-hero">
        <div className="travel-tools-hero-content">
          <span className="travel-tools-tag">
            SMART TRAVEL EXPERIENCE
          </span>

          <h1>
            Travel Smarter with <span>Travel Tools</span>
          </h1>

          <p>
            Everything you need for a smooth and stress-free journey.
            Explore useful travel tools and plan your next adventure
            with confidence.
          </p>

          <a href="#travel-tools-list" className="travel-tools-hero-btn">
            Explore Travel Tools →
          </a>
        </div>

        <div className="travel-tools-hero-visual">
          <div className="travel-tools-globe">🌍</div>
          <span className="travel-floating-icon icon-one">✈️</span>
          <span className="travel-floating-icon icon-two">📍</span>
          <span className="travel-floating-icon icon-three">🧳</span>
        </div>
      </section>

      {/* Intro Section */}
      <section className="travel-tools-intro" id="travel-tools-list">
        <div>
          <span className="travel-tools-section-tag">
            PLAN YOUR JOURNEY
          </span>

          <h2>Explore Our Travel Tools</h2>

          <p>
            Choose the right tool to make your travel planning
            easier, smarter and more convenient.
          </p>
        </div>

        <div className="travel-tools-count">
          <strong>06</strong>
          <span>Useful Tools</span>
        </div>
      </section>

      {/* Tools Grid */}
      <section className="travel-tools-grid">
        {tools.map((tool) => (
          <article
            className={`travel-tool-card ${tool.color}`}
            key={tool.title}
          >
            <div className="travel-tool-card-top">
              <div className="travel-tool-icon">
                {tool.icon}
              </div>

              <span className="travel-tool-arrow">↗</span>
            </div>

            <h3>{tool.title}</h3>

            <p>{tool.description}</p>

            <Link to={tool.path} className="travel-tool-link">
              {tool.label}
              <span>→</span>
            </Link>
          </article>
        ))}
      </section>

      {/* Travel Tip Section */}
      <section className="travel-tools-tip">
        <div className="travel-tools-tip-icon">💡</div>

        <div>
          <span>TRAVEL TIP</span>
          <h3>Plan Ahead, Travel Better!</h3>
          <p>
            Check the weather, understand your travel budget and
            prepare your checklist before starting your journey.
          </p>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="travel-tools-bottom">
        <h2>Ready for Your Next Adventure?</h2>

        <p>
          Create your personalized travel plan and explore India
          with Dream Destination.
        </p>

        <Link to="/ai-trip-planner">
          Plan Your Dream Trip →
        </Link>
      </section>

    </div>
  );
}
