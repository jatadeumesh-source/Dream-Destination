
import { Link } from "react-router-dom";
import "./WhyChooseUs.css";

const advantages = [
  {
    icon: "✦",
    title: "Personalized Experiences",
    description:
      "Explore travel possibilities and plan journeys around your interests, preferences and travel style."
  },
  {
    icon: "◈",
    title: "Smart Travel Planning",
    description:
      "Make trip planning easier with organized destination information and smart planning tools."
  },
  {
    icon: "◎",
    title: "Handpicked Destinations",
    description:
      "Discover interesting destinations across India, from peaceful beaches to beautiful mountain escapes."
  },
  {
    icon: "◇",
    title: "Transparent Information",
    description:
      "Explore package details, inclusions, exclusions and important travel information before planning."
  },
  {
    icon: "✧",
    title: "Convenient Planning",
    description:
      "Find destinations, compare travel possibilities and explore packages in one convenient place."
  },
  {
    icon: "♡",
    title: "Traveller-Focused Approach",
    description:
      "We aim to make every stage of discovering and planning your journey simple and enjoyable."
  }
];

const planningSteps = [
  {
    number: "01",
    title: "Discover",
    description:
      "Explore destinations, travel ideas and experiences across India."
  },
  {
    number: "02",
    title: "Personalize",
    description:
      "Choose your interests, travel preferences and journey requirements."
  },
  {
    number: "03",
    title: "Plan",
    description:
      "Explore suitable packages and organize your travel itinerary."
  },
  {
    number: "04",
    title: "Experience",
    description:
      "Get ready to enjoy your journey with a well-planned travel experience."
  }
];

export default function WhyChooseUs() {
  return (
    <div className="why-choose-page">

      {/* HERO SECTION */}
      <section className="why-choose-hero">
        <div className="why-choose-hero-overlay"></div>

        <div className="why-choose-hero-content">
          <span>THE DREAM DESTINATION DIFFERENCE</span>

          <h1>Travel Better. Explore More. Dream Bigger.</h1>

          <p>
            Discover a smarter and more convenient way to explore
            India with travel inspiration, personalized planning
            and thoughtfully organized experiences.
          </p>

          <div className="why-choose-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Why Choose Us</span>
          </div>

          <Link to="/destinations" className="why-choose-hero-btn">
            Explore Destinations <span>→</span>
          </Link>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="why-choose-intro">
        <span className="why-choose-label">WHY DREAM DESTINATION?</span>

        <h2>Your Journey Deserves More Than Just a Destination</h2>

        <p>
          Every traveller has a different dream. Some want peaceful
          mountain escapes, some love beautiful beaches, while others
          enjoy discovering history and culture.
        </p>

        <p>
          Dream Destination brings destination discovery, travel
          inspiration and convenient trip planning together to help
          you move closer to your next adventure.
        </p>
      </section>

      {/* MAIN IMAGE SECTION */}
      <section className="why-choose-story">
        <div className="why-choose-story-image">
          <img
            src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=85"
            alt="Beautiful travel destination landscape"
          />

          <div className="why-choose-image-caption">
            <span>EXPLORE INDIA</span>
            <h3>Every Journey Begins With a Dream</h3>
          </div>
        </div>

        <div className="why-choose-story-content">
          <span className="why-choose-label">OUR APPROACH</span>

          <h2>Making Travel Planning Simpler and More Meaningful</h2>

          <p>
            Planning a memorable journey involves discovering the
            right places, understanding travel options and organizing
            important details.
          </p>

          <p>
            Our goal is to bring these elements together through an
            easy-to-use travel platform designed around the needs
            of modern travellers.
          </p>

          <ul>
            <li><span>✓</span> Discover destinations across India</li>
            <li><span>✓</span> Explore organized tour packages</li>
            <li><span>✓</span> Find useful travel planning information</li>
            <li><span>✓</span> Plan journeys around your preferences</li>
          </ul>

          <Link to="/about-us" className="why-choose-text-link">
            Learn More About Us →
          </Link>
        </div>
      </section>

      {/* ADVANTAGES */}
      <section className="why-choose-advantages">
        <div className="why-choose-section-heading">
          <span className="why-choose-label">THE ADVANTAGES</span>
          <h2>Why Travel With Dream Destination?</h2>
          <p>
            A thoughtful collection of features designed to make
            discovering and planning your journey more convenient.
          </p>
        </div>

        <div className="why-choose-advantages-grid">
          {advantages.map((item, index) => (
            <article className="why-choose-advantage-card" key={index}>
              <div className="why-choose-advantage-icon">
                {item.icon}
              </div>

              <h3>{item.title}</h3>

              <p>{item.description}</p>

              <span className="why-choose-card-number">
                0{index + 1}
              </span>
            </article>
          ))}
        </div>
      </section>

      {/* PERSONALIZED EXPERIENCE */}
      <section className="why-choose-personalized">
        <div className="why-choose-personalized-content">
          <span className="why-choose-label">
            YOUR JOURNEY, YOUR WAY
          </span>

          <h2>Travel Experiences That Match Your Dreams</h2>

          <p>
            Whether you are planning a relaxing holiday, an adventure
            with friends, a family vacation or a cultural journey,
            discover possibilities that match your travel interests.
          </p>

          <Link to="/ai-trip-planner" className="why-choose-personalized-btn">
            Explore AI Trip Planner <span>→</span>
          </Link>
        </div>

        <div className="why-choose-personalized-image">
          <img
            src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85"
            alt="Mountain travel experience"
          />
        </div>
      </section>

      {/* TRUST AND COMFORT */}
      <section className="why-choose-trust">
        <div className="why-choose-section-heading">
          <span className="why-choose-label">TRAVEL WITH CONFIDENCE</span>
          <h2>Important Things for a Better Journey</h2>
          <p>
            Good travel planning begins with clear information
            and thoughtful preparation.
          </p>
        </div>

        <div className="why-choose-trust-grid">
          <div className="why-choose-trust-item">
            <span>01</span>
            <h3>Clear Information</h3>
            <p>
              Understand destinations, package details and
              travel requirements before making decisions.
            </p>
          </div>

          <div className="why-choose-trust-item">
            <span>02</span>
            <h3>Better Preparation</h3>
            <p>
              Organize important travel details and prepare
              for your journey in advance.
            </p>
          </div>

          <div className="why-choose-trust-item">
            <span>03</span>
            <h3>Informed Decisions</h3>
            <p>
              Compare available travel possibilities and
              choose options that suit your preferences.
            </p>
          </div>

          <div className="why-choose-trust-item">
            <span>04</span>
            <h3>Traveller Support</h3>
            <p>
              Find contact and enquiry options when you
              need assistance with travel planning.
            </p>
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="why-choose-process">
        <div className="why-choose-section-heading">
          <span className="why-choose-label">HOW IT WORKS</span>
          <h2>Four Steps Towards Your Dream Journey</h2>
          <p>
            A simple approach to discovering and planning
            your next travel experience.
          </p>
        </div>

        <div className="why-choose-process-grid">
          {planningSteps.map((step) => (
            <div className="why-choose-process-item" key={step.number}>
              <span className="why-choose-process-number">
                {step.number}
              </span>

              <h3>{step.title}</h3>

              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="why-choose-cta">
        <div className="why-choose-cta-overlay"></div>

        <div className="why-choose-cta-content">
          <span>YOUR NEXT ADVENTURE AWAITS</span>

          <h2>Let's Turn Your Travel Dreams Into Reality</h2>

          <p>
            Start exploring India's beautiful destinations
            and discover the possibilities for your next journey.
          </p>

          <div className="why-choose-cta-actions">
            <Link to="/destinations" className="why-choose-cta-primary">
              Explore Destinations →
            </Link>

            <Link to="/contact-us" className="why-choose-cta-secondary">
              Contact Us
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
