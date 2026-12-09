
import { Link, useLocation } from "react-router-dom";
import "./Breadcrumb.css";

const routeNames = {
  "explore-india": "Explore India",
  destinations: "Destinations",
  "tour-packages": "Tour Packages",
  offers: "Offers",
  "about-us": "About Us",
  "contact-us": "Contact Us",
  gallery: "Gallery",
  "travel-blog": "Travel Blog",
  "ai-trip-planner": "AI Trip Planner",
  "travel-tools": "Travel Tools",
};

export default function Breadcrumb({ items }) {
  const location = useLocation();

  const breadcrumbItems = items || location.pathname
    .split("/")
    .filter(Boolean)
    .map((segment) => ({
      label: routeNames[segment] ||
        segment
          .replace(/-/g, " ")
          .replace(/\b\w/g, (letter) => letter.toUpperCase()),
      path: `/${segment}`,
    }));

  return (
    <nav className="breadcrumb" aria-label="Breadcrumb">
      <Link to="/">Home</Link>

      {breadcrumbItems.map((item, index) => {
        const isLast = index === breadcrumbItems.length - 1;

        return (
          <span className="breadcrumb-item" key={`${item.path}-${index}`}>
            <span className="breadcrumb-separator">/</span>

            {isLast ? (
              <span className="breadcrumb-current" aria-current="page">
                {item.label}
              </span>
            ) : item.path ? (
              <Link to={item.path}>{item.label}</Link>
            ) : (
              <span>{item.label}</span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
