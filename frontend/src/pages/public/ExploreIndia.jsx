
import { Link } from "react-router-dom";
import "./ExploreIndia.css";

const experiences = [
  {
    title: "Mountains & Hills",
    description: "Discover peaceful valleys, snow-covered peaks and beautiful hill stations.",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1000&q=85",
    link: "/destinations?category=mountains",
  },
  {
    title: "Beaches & Islands",
    description: "Relax beside turquoise waters, golden sands and breathtaking coastlines.",
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=85",
    link: "/destinations?category=beaches",
  },
  {
    title: "Heritage & Culture",
    description: "Explore magnificent forts, royal palaces and India's rich history.",
    image: "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1000&q=85",
    link: "/destinations?category=heritage",
  },
  {
    title: "Nature & Wildlife",
    description: "Experience lush forests, wildlife sanctuaries and natural wonders.",
    image: "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1000&q=85",
    link: "/destinations?category=nature",
  },
];

const highlights = [
  { number: "01", title: "Discover", text: "Find places that match your travel dreams." },
  { number: "02", title: "Personalize", text: "Explore journeys based on your interests." },
  { number: "03", title: "Experience", text: "Create memories across incredible India." },
];

export default function ExploreIndia() {
  return (
    <div className="explore-page">
      <section className="explore-hero">
        <div className="explore-hero-overlay" />
        <div className="explore-hero-content">
          <span className="explore-eyebrow">A LAND OF DIVERSE EXPERIENCES</span>
          <h1>Explore the soul of <em>Incredible India.</em></h1>
          <p>
            From the mighty Himalayas to tropical coastlines,
            discover the places, cultures and experiences that make India extraordinary.
          </p>
          <Link to="/destinations" className="explore-primary-link">
            Discover Destinations <span>→</span>
          </Link>
        </div>
        <div className="explore-hero-caption">INDIA · A JOURNEY OF A THOUSAND STORIES</div>
      </section>

      <section className="explore-intro">
        <div className="explore-container explore-intro-grid">
          <div>
            <span className="explore-label">THE BEAUTY OF INDIA</span>
            <h2>One country.<br /><em>Endless discoveries.</em></h2>
          </div>
          <p>
            Every corner of India tells a different story. Wander through
            historic cities, find quiet mountain escapes, enjoy coastal
            sunsets and experience traditions that have lived for generations.
            Your next unforgettable journey begins here.
          </p>
        </div>
      </section>

      <section className="explore-experiences">
        <div className="explore-container">
          <div className="explore-section-heading">
            <span className="explore-label">FIND YOUR KIND OF JOURNEY</span>
            <h2>Explore by experience.</h2>
            <p>Choose the travel experience that speaks to you.</p>
          </div>

          <div className="explore-experience-grid">
            {experiences.map((item) => (
              <Link to={item.link} className="explore-experience-card" key={item.title}>
                <img src={item.image} alt={item.title} />
                <div className="explore-experience-overlay">
                  <span>EXPLORE EXPERIENCE</span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <strong>Discover more ↗</strong>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="explore-journey">
        <div className="explore-container">
          <div className="explore-section-heading">
            <span className="explore-label">YOUR JOURNEY STARTS HERE</span>
            <h2>From inspiration to experience.</h2>
          </div>

          <div className="explore-journey-grid">
            {highlights.map((item) => (
              <article className="explore-journey-card" key={item.number}>
                <span>{item.number}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="explore-cta">
        <div className="explore-container">
          <span className="explore-label">YOUR INDIA STORY AWAITS</span>
          <h2>Where will your next journey take you?</h2>
          <Link to="/destinations" className="explore-primary-link">
            Find Your Destination →
          </Link>
        </div>
      </section>
    </div>
  );
}
