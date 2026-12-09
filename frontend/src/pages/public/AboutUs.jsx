
import { Link } from "react-router-dom";
import "./AboutUs.css";

const values = [
  {
    icon: "✦",
    title: "Personalized Journeys",
    description:
      "Every traveller is unique. We believe every journey should reflect individual interests, preferences and travel dreams."
  },
  {
    icon: "◇",
    title: "Quality Experiences",
    description:
      "We focus on thoughtfully planned travel experiences that make every destination more meaningful and memorable."
  },
  {
    icon: "♡",
    title: "Traveller First",
    description:
      "Your comfort, convenience and satisfaction remain at the heart of every travel experience we plan."
  },
  {
    icon: "✧",
    title: "Smart Travel Planning",
    description:
      "We bring technology and travel planning together to make discovering India easier and more convenient."
  }
];

const reasons = [
  "Carefully curated travel packages",
  "Personalized trip planning",
  "Smart AI-powered travel assistance",
  "Convenient travel planning tools",
  "Destination-focused experiences",
  "Dedicated traveller support"
];

export default function AboutUs() {
  return (
    <div className="about-page">

      {/* Hero Section */}
      <section className="about-hero">
        <div className="about-hero-overlay">
          <div className="about-hero-content">
            <span className="about-eyebrow">
              GET TO KNOW US
            </span>

            <h1>
              More Than Travel.
              <br />
              It's About Experiences.
            </h1>

            <p>
              We believe every journey tells a story.
              Discover how Dream Destination brings your
              travel dreams closer to reality.
            </p>

            <a href="#our-story" className="about-hero-link">
              Discover Our Story <span>→</span>
            </a>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="about-intro" id="our-story">
        <div className="about-intro-image">
          <img
            src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1000&q=85"
            alt="Beautiful travel journey"
          />
          <div className="about-image-caption">
            <span>DISCOVER</span>
            <strong>Explore Beyond Boundaries</strong>
          </div>
        </div>

        <div className="about-intro-content">
          <span className="about-section-label">
            OUR STORY
          </span>

          <h2>
            Making Every Journey
            <span> Worth Remembering.</span>
          </h2>

          <p>
            Dream Destination is an AI-powered smart travel
            and tourism platform created with a simple vision:
            making travel planning easier, smarter and more
            enjoyable.
          </p>

          <p>
            From the peaceful backwaters of Kerala to the
            majestic mountains of Ladakh, India offers countless
            unforgettable experiences. We aim to bring these
            destinations closer to travellers through carefully
            planned packages and smart travel solutions.
          </p>

          <p>
            Our goal is to combine travel discovery, personalized
            planning and modern technology in one convenient
            platform.
          </p>

          <Link to="/explore-india" className="about-text-link">
            Explore India <span>→</span>
          </Link>
        </div>
      </section>

      {/* Mission and Vision */}
      <section className="about-mission">
        <div className="about-mission-heading">
          <span className="about-section-label">
            WHAT DRIVES US
          </span>
          <h2>Our Mission & Vision</h2>
          <p>
            Building a smarter and more meaningful way to
            discover the incredible beauty of India.
          </p>
        </div>

        <div className="about-mission-grid">
          <div className="about-mission-card mission-card">
            <div className="about-card-icon">◎</div>
            <span>OUR MISSION</span>
            <h3>Making Travel Simple & Accessible</h3>
            <p>
              Our mission is to simplify travel planning by
              bringing destination discovery, personalized
              itineraries and useful travel tools together
              in one platform.
            </p>
          </div>

          <div className="about-mission-card vision-card">
            <div className="about-card-icon">✧</div>
            <span>OUR VISION</span>
            <h3>Inspiring Every Dream Journey</h3>
            <p>
              Our vision is to create a smart travel platform
              that inspires people to explore India and
              experience its diverse destinations with
              confidence.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="about-values">
        <div className="about-values-heading">
          <span className="about-section-label">
            WHAT WE BELIEVE IN
          </span>
          <h2>The Values Behind Every Journey</h2>
          <p>
            The principles that guide our approach to travel
            discovery and planning.
          </p>
        </div>

        <div className="about-values-grid">
          {values.map((value, index) => (
            <div className="about-value-card" key={index}>
              <div className="about-value-icon">
                {value.icon}
              </div>

              <h3>{value.title}</h3>

              <p>{value.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="about-why">
        <div className="about-why-image">
          <img
            src="https://images.unsplash.com/photo-1530789253388-582c481c54b0?auto=format&fit=crop&w=1100&q=85"
            alt="Traveller exploring a beautiful destination"
          />
        </div>

        <div className="about-why-content">
          <span className="about-section-label">
            THE DREAM DESTINATION DIFFERENCE
          </span>

          <h2>
            Why Choose
            <span> Dream Destination?</span>
          </h2>

          <p>
            Travel planning should be exciting, not complicated.
            We are bringing useful travel services and smart
            technology together to create a convenient planning
            experience.
          </p>

          <div className="about-reasons">
            {reasons.map((reason, index) => (
              <div className="about-reason" key={index}>
                <span className="about-check">✓</span>
                <span>{reason}</span>
              </div>
            ))}
          </div>

          <Link to="/tour-packages" className="about-why-link">
            Discover Our Packages →
          </Link>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="about-cta">
        <div className="about-cta-content">
          <span>YOUR STORY STARTS WITH A JOURNEY</span>

          <h2>
            The World Is Waiting.
            <br />
            Let's Explore India.
          </h2>

          <p>
            Find inspiration, discover beautiful destinations
            and start planning your next memorable journey.
          </p>

          <Link to="/explore-india" className="about-cta-link">
            Start Exploring <span>→</span>
          </Link>
        </div>
      </section>

    </div>
  );
}
