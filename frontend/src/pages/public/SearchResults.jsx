
import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import "./SearchResults.css";

const destinations = [
  {
    name: "Goa",
    type: "Destination",
    location: "Goa",
    description: "Beautiful beaches and coastal experiences.",
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=85",
    link: "/destination/goa",
  },
  {
    name: "Manali",
    type: "Destination",
    location: "Himachal Pradesh",
    description: "Mountain views, valleys and adventure.",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=85",
    link: "/destination/manali",
  },
  {
    name: "Jaipur",
    type: "Destination",
    location: "Rajasthan",
    description: "Royal palaces and historic architecture.",
    image: "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=800&q=85",
    link: "/destination/jaipur",
  },
  {
    name: "Kerala",
    type: "Destination",
    location: "Kerala",
    description: "Backwaters, green hills and nature.",
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=800&q=85",
    link: "/destination/kerala",
  },
];

const packages = [
  {
    name: "Royal Rajasthan Escape",
    type: "Tour Package",
    location: "Jaipur · Jodhpur · Udaipur",
    description: "A royal heritage journey through Rajasthan.",
    image: "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=800&q=85",
    link: "/tour-package/royal-rajasthan-escape",
    price: "₹24,999",
  },
  {
    name: "Himachal Mountain Retreat",
    type: "Tour Package",
    location: "Shimla · Manali",
    description: "A peaceful Himalayan mountain escape.",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=85",
    link: "/tour-package/himachal-mountain-retreat",
    price: "₹18,999",
  },
  {
    name: "Kerala Serenity",
    type: "Tour Package",
    location: "Munnar · Alleppey · Kochi",
    description: "A relaxing journey through Kerala.",
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=800&q=85",
    link: "/tour-package/kerala-serenity",
    price: "₹21,999",
  },
  {
    name: "Goa Coastal Holiday",
    type: "Tour Package",
    location: "North Goa · South Goa",
    description: "A memorable beach holiday in Goa.",
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=85",
    link: "/tour-package/goa-coastal-holiday",
    price: "₹14,999",
  },
];

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("query") || "";

  const results = useMemo(() => {
    const allItems = [...destinations, ...packages];
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) return [];

    return allItems.filter((item) => {
      const searchableText =
        `${item.name} ${item.location} ${item.type} ${item.description}`.toLowerCase();

      return searchableText.includes(normalizedQuery);
    });
  }, [query]);

  return (
    <div className="search-results-page">
      <section className="search-results-hero">
        <div className="search-results-container">
          <span>FIND YOUR NEXT EXPERIENCE</span>
          <h1>Search <em>results.</em></h1>
          <p>
            Discover destinations and journeys that match your interests.
          </p>
        </div>
      </section>

      <section className="search-results-main">
        <div className="search-results-container">
          <div className="search-results-heading">
            <div>
              <span className="search-results-label">YOUR SEARCH</span>
              <h2>
                {query.trim()
                  ? <>Results for "<em>{query}</em>"</>
                  : "Start exploring India."}
              </h2>
              <p>
                {query.trim()
                  ? `${results.length} matching result${results.length === 1 ? "" : "s"} found`
                  : "Enter a search term to discover destinations and tour packages."}
              </p>
            </div>
            <Link to="/destinations">Browse All Destinations →</Link>
          </div>

          {results.length > 0 ? (
            <div className="search-results-grid">
              {results.map((item) => (
                <article
                  className="search-result-card"
                  key={`${item.type}-${item.name}`}
                >
                  <Link to={item.link} className="search-result-image">
                    <img src={item.image} alt={item.name} />
                    <span>{item.type}</span>
                  </Link>

                  <div className="search-result-content">
                    <small>{item.location}</small>
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>

                    <div className="search-result-bottom">
                      {item.price && <strong>{item.price}</strong>}
                      <Link to={item.link}>View Details ↗</Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="search-results-empty">
              <span>⌕</span>
              <h3>{query.trim() ? "No matching results found" : "What would you like to explore?"}</h3>
              <p>
                {query.trim()
                  ? "Try another destination name, state or package keyword."
                  : "Search for a destination or travel package to get started."}
              </p>
              <div>
                <Link to="/destinations">Explore Destinations</Link>
                <Link to="/tour-packages">View Tour Packages</Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
