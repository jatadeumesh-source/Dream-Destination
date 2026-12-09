
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./TravelBlog.css";

const blogPosts = [
  {
    id: 1,
    slug: "exploring-kerala",
    title: "Exploring Kerala: God's Own Country",
    category: "Nature",
    date: "December 02, 2026",
    author: "Dream Destination Team",
    readTime: "6 min read",
    image: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1400&q=85",
    excerpt: "Discover Kerala's peaceful backwaters, lush green landscapes, beautiful hill stations and rich cultural experiences.",
    content: [
      {
        heading: "Introduction to Kerala",
        paragraphs: [
          "Kerala, located in the southwestern part of India, is famous for its beautiful natural landscapes, peaceful backwaters, green hills and rich cultural traditions.",
          "From relaxing houseboat experiences to scenic hill stations, Kerala offers a wonderful combination of nature, culture and memorable travel experiences."
        ]
      },
      {
        heading: "Explore the Backwaters",
        paragraphs: [
          "The backwaters of Kerala are among its most attractive experiences. Visitors can enjoy peaceful boat journeys through palm-lined waterways and traditional villages.",
          "Alleppey and Kumarakom are popular places to experience Kerala's backwater beauty."
        ]
      },
      {
        heading: "Discover Hill Stations",
        paragraphs: [
          "Munnar is known for its tea plantations, green mountains and pleasant climate. It is an excellent destination for travellers who enjoy nature and scenic landscapes.",
          "Visitors can explore viewpoints, waterfalls and beautiful plantation surroundings."
        ]
      },
      {
        heading: "Best Time to Visit",
        paragraphs: [
          "The cooler months from October to March are generally preferred for sightseeing and outdoor activities. Monsoon months offer a different experience with lush green scenery, although heavy rainfall can affect travel plans."
        ]
      },
      {
        heading: "Travel Tips",
        paragraphs: [
          "Plan your destinations in advance, carry comfortable clothing and check local weather conditions before travelling.",
          "Respect local traditions, keep natural places clean and try authentic Kerala cuisine during your journey."
        ]
      }
    ]
  },
  {
    id: 2,
    slug: "rajasthan-royal-heritage",
    title: "Rajasthan: A Journey Through Royal Heritage",
    category: "Culture",
    date: "November 25, 2026",
    author: "Travel Editorial Team",
    readTime: "5 min read",
    image: "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1400&q=85",
    excerpt: "Explore magnificent forts, royal palaces, colourful markets and the fascinating heritage of Rajasthan.",
    content: [
      {
        heading: "Discover Royal Rajasthan",
        paragraphs: [
          "Rajasthan is famous for its grand forts, royal palaces, desert landscapes and colourful traditions. Its cities offer a glimpse into India's fascinating history.",
          "Jaipur, Udaipur, Jodhpur and Jaisalmer are among the popular destinations in the state."
        ]
      },
      {
        heading: "Forts and Palaces",
        paragraphs: [
          "Rajasthan has many impressive historical monuments. Amber Fort, Mehrangarh Fort and City Palace are well-known attractions that showcase remarkable architecture.",
          "These places offer opportunities to understand the region's royal history and artistic heritage."
        ]
      },
      {
        heading: "Culture and Food",
        paragraphs: [
          "Rajasthani culture is known for traditional music, folk dances, handicrafts and colourful festivals.",
          "Travellers can also enjoy regional dishes such as dal baati churma and gatte ki sabzi."
        ]
      },
      {
        heading: "Travel Tips",
        paragraphs: [
          "Choose comfortable clothing, stay hydrated during warmer months and plan enough time for sightseeing.",
          "October to March is generally a comfortable period for exploring many parts of Rajasthan."
        ]
      }
    ]
  },
  {
    id: 3,
    slug: "goa-beach-travel-guide",
    title: "Goa Travel Guide: Beaches and Beyond",
    category: "Beaches",
    date: "November 18, 2026",
    author: "Dream Destination Team",
    readTime: "7 min read",
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1400&q=85",
    excerpt: "Explore beautiful beaches, coastal villages, local food and relaxing experiences across Goa.",
    content: [
      {
        heading: "Welcome to Goa",
        paragraphs: [
          "Goa is a popular coastal destination known for its beaches, Portuguese-influenced architecture, local markets and relaxed atmosphere.",
          "It offers experiences for beach lovers, families, adventure seekers and travellers interested in culture."
        ]
      },
      {
        heading: "Beautiful Beaches",
        paragraphs: [
          "Baga, Calangute, Palolem and Colva are some of Goa's well-known beaches. Each offers a different atmosphere and coastal experience.",
          "Visitors can enjoy scenic sunsets, beach walks and selected water activities depending on local conditions."
        ]
      },
      {
        heading: "Explore Local Culture",
        paragraphs: [
          "Goa has a distinctive cultural identity reflected in its architecture, festivals, churches and cuisine.",
          "Old Goa is particularly known for its historic churches and heritage attractions."
        ]
      },
      {
        heading: "Best Time to Visit",
        paragraphs: [
          "November to February is a popular period for beach holidays because of generally pleasant weather. Monsoon travel offers lush landscapes but can limit some outdoor activities."
        ]
      }
    ]
  },
  {
    id: 4,
    slug: "ladakh-adventure-guide",
    title: "Ladakh: The Ultimate Mountain Adventure",
    category: "Adventure",
    date: "November 10, 2026",
    author: "Travel Editorial Team",
    readTime: "8 min read",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=85",
    excerpt: "Experience dramatic mountain landscapes, high-altitude lakes and unforgettable Himalayan journeys.",
    content: [
      {
        heading: "Discover Ladakh",
        paragraphs: [
          "Ladakh is known for its dramatic mountain landscapes, high-altitude lakes, monasteries and unique local culture.",
          "It attracts travellers looking for scenic road journeys, photography and mountain adventures."
        ]
      },
      {
        heading: "Popular Attractions",
        paragraphs: [
          "Pangong Lake, Nubra Valley, Leh Palace and Thiksey Monastery are among the region's well-known attractions.",
          "The landscapes around these places offer unforgettable views of the Himalayas."
        ]
      },
      {
        heading: "Important Travel Preparation",
        paragraphs: [
          "Ladakh is a high-altitude destination. Travellers should allow sufficient time to acclimatise and avoid rushing into strenuous activities.",
          "Check road conditions, weather updates and local travel advisories before starting your journey."
        ]
      }
    ]
  },
  {
    id: 5,
    slug: "andaman-island-escape",
    title: "Andaman Islands: A Tropical Escape",
    category: "Beaches",
    date: "November 03, 2026",
    author: "Dream Destination Team",
    readTime: "5 min read",
    image: "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=1400&q=85",
    excerpt: "Discover turquoise waters, beautiful islands, peaceful beaches and exciting water activities.",
    content: [
      {
        heading: "Island Beauty",
        paragraphs: [
          "The Andaman and Nicobar Islands are known for beautiful coastlines, clear waters, tropical forests and peaceful island experiences.",
          "They are a wonderful choice for travellers interested in nature and coastal scenery."
        ]
      },
      {
        heading: "Things to Experience",
        paragraphs: [
          "Visitors can explore beaches, enjoy boat journeys and experience selected water activities such as snorkelling and scuba diving with authorised operators.",
          "Havelock Island, now officially known as Swaraj Dweep, is a popular destination."
        ]
      },
      {
        heading: "Travel Planning",
        paragraphs: [
          "Plan ferry connections and accommodation in advance. Weather conditions can affect island transport, so keep some flexibility in your schedule."
        ]
      }
    ]
  },
  {
    id: 6,
    slug: "himachal-hill-stations",
    title: "Himachal Pradesh: Beautiful Hill Stations",
    category: "Mountains",
    date: "October 27, 2026",
    author: "Travel Editorial Team",
    readTime: "6 min read",
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=85",
    excerpt: "Explore mountain towns, scenic valleys, peaceful landscapes and memorable Himalayan experiences.",
    content: [
      {
        heading: "Explore Himachal Pradesh",
        paragraphs: [
          "Himachal Pradesh is a beautiful Himalayan state known for mountain scenery, valleys, rivers and charming hill towns.",
          "It offers experiences ranging from peaceful family holidays to outdoor adventures."
        ]
      },
      {
        heading: "Popular Hill Stations",
        paragraphs: [
          "Shimla, Manali, Dharamshala and Dalhousie are popular places to explore.",
          "Each destination offers its own combination of mountain views, local culture and sightseeing opportunities."
        ]
      },
      {
        heading: "Activities and Experiences",
        paragraphs: [
          "Travellers can enjoy nature walks, local markets, scenic drives and selected adventure activities.",
          "Always check weather conditions and local guidance before planning mountain activities."
        ]
      }
    ]
  }
];

const categories = [
  "All Articles",
  "Nature",
  "Culture",
  "Beaches",
  "Adventure",
  "Mountains"
];

export default function TravelBlog() {
  const [activeCategory, setActiveCategory] = useState("All Articles");
  const [search, setSearch] = useState("");
  const [selectedPost, setSelectedPost] = useState(null);

  const filteredPosts = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return blogPosts.filter((post) => {
      const matchesCategory =
        activeCategory === "All Articles" ||
        post.category === activeCategory;

      const matchesSearch =
        !searchText ||
        post.title.toLowerCase().includes(searchText) ||
        post.excerpt.toLowerCase().includes(searchText) ||
        post.category.toLowerCase().includes(searchText);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const openArticle = (post) => {
    setSelectedPost(post);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const backToArticles = () => {
    setSelectedPost(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const shareArticle = async () => {
    const shareData = {
      title: selectedPost.title,
      text: selectedPost.excerpt,
      url: window.location.href
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(
          `${selectedPost.title} - ${window.location.href}`
        );
        alert("Article link copied!");
      } else {
        alert("Sharing is not supported on this browser.");
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        alert("Unable to share this article.");
      }
    }
  };

  const featuredPost = blogPosts[0];

  return (
    <div className="travel-blog-page">

      {!selectedPost ? (
        <>
          <section className="travel-blog-hero">
            <div className="travel-blog-hero-overlay"></div>

            <div className="travel-blog-hero-content">
              <span className="travel-blog-eyebrow">
                THE TRAVEL JOURNAL
              </span>

              <h1>Stories That Inspire You to Explore</h1>

              <p>
                Travel inspiration, destination guides and stories
                that bring India's incredible beauty closer to you.
              </p>

              <div className="travel-blog-breadcrumb">
                <Link to="/">Home</Link>
                <span>/</span>
                <span>Travel Blog</span>
              </div>
            </div>
          </section>

          <section className="travel-blog-intro">
            <span>DISCOVER • DREAM • EXPLORE</span>
            <h2>Welcome to Our Travel Journal</h2>
            <p>
              Find inspiration for your next adventure through
              destination guides, travel ideas and stories.
            </p>
          </section>

          <section className="travel-blog-featured">
            <div className="travel-blog-featured-image">
              <img src={featuredPost.image} alt={featuredPost.title} />
              <span className="travel-blog-featured-badge">
                FEATURED STORY
              </span>
            </div>

            <div className="travel-blog-featured-content">
              <span className="travel-blog-post-category">
                {featuredPost.category}
              </span>

              <h2>{featuredPost.title}</h2>
              <p>{featuredPost.excerpt}</p>

              <div className="travel-blog-post-meta">
                <span>{featuredPost.date}</span>
                <span>•</span>
                <span>{featuredPost.readTime}</span>
              </div>

              <button
                className="travel-blog-read-link"
                onClick={() => openArticle(featuredPost)}
              >
                Read Full Story <span>→</span>
              </button>
            </div>
          </section>

          <section className="travel-blog-list-section">
            <div className="travel-blog-section-heading">
              <div>
                <span>OUR LATEST STORIES</span>
                <h2>Explore Travel Articles</h2>
              </div>

              <p>
                Ideas and inspiration for every kind of traveller.
              </p>
            </div>

            <div className="travel-blog-search">
              <span>⌕</span>

              <input
                type="text"
                placeholder="Search travel articles..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </div>

            <div className="travel-blog-filters">
              {categories.map((category) => (
                <button
                  type="button"
                  key={category}
                  className={
                    activeCategory === category ? "active" : ""
                  }
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="travel-blog-grid">
              {filteredPosts.map((post) => (
                <article className="travel-blog-card" key={post.id}>
                  <button
                    className="travel-blog-card-image"
                    onClick={() => openArticle(post)}
                  >
                    <img src={post.image} alt={post.title} loading="lazy" />
                    <span>{post.category}</span>
                  </button>

                  <div className="travel-blog-card-content">
                    <div className="travel-blog-card-meta">
                      <span>{post.date}</span>
                      <span>•</span>
                      <span>{post.readTime}</span>
                    </div>

                    <h3>{post.title}</h3>
                    <p>{post.excerpt}</p>

                    <button
                      className="travel-blog-card-link"
                      onClick={() => openArticle(post)}
                    >
                      Read More <span>→</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {filteredPosts.length === 0 && (
              <div className="travel-blog-empty">
                <h3>No Articles Found</h3>
                <p>
                  Try another search keyword or choose a different category.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setActiveCategory("All Articles");
                  }}
                >
                  Clear Filters
                </button>
              </div>
            )}

            <p className="travel-blog-results">
              Showing {filteredPosts.length} of {blogPosts.length} articles
            </p>
          </section>

          <section className="travel-blog-cta">
            <div className="travel-blog-cta-overlay"></div>

            <div className="travel-blog-cta-content">
              <span>FIND YOUR NEXT DESTINATION</span>

              <h2>Your Next Great Journey Begins With an Idea</h2>

              <p>
                Explore amazing destinations across India and
                turn your travel inspiration into a plan.
              </p>

              <Link to="/destinations" className="travel-blog-cta-link">
                Discover Destinations <span>→</span>
              </Link>
            </div>
          </section>
        </>
      ) : (
        <article className="travel-blog-article">

          <div className="travel-blog-article-hero">
            <img src={selectedPost.image} alt={selectedPost.title} />

            <div className="travel-blog-article-hero-overlay"></div>

            <div className="travel-blog-article-hero-content">
              <span>{selectedPost.category}</span>
              <h1>{selectedPost.title}</h1>

              <div className="travel-blog-article-meta">
                <span>{selectedPost.author}</span>
                <span>•</span>
                <span>{selectedPost.date}</span>
                <span>•</span>
                <span>{selectedPost.readTime}</span>
              </div>
            </div>
          </div>

          <div className="travel-blog-article-container">

            <button
              className="travel-blog-back"
              onClick={backToArticles}
            >
              ← Back to All Articles
            </button>

            <div className="travel-blog-article-layout">

              <aside className="travel-blog-contents">
                <h3>IN THIS ARTICLE</h3>

                {selectedPost.content.map((section, index) => (
                  <a href={`#blog-section-${index}`} key={index}>
                    {section.heading}
                  </a>
                ))}

                <button onClick={shareArticle}>
                  ↗ Share Article
                </button>
              </aside>

              <div className="travel-blog-article-body">
                <p className="travel-blog-article-intro">
                  {selectedPost.excerpt}
                </p>

                {selectedPost.content.map((section, index) => (
                  <section
                    id={`blog-section-${index}`}
                    className="travel-blog-content-section"
                    key={index}
                  >
                    <h2>{section.heading}</h2>

                    {section.paragraphs.map((paragraph, paragraphIndex) => (
                      <p key={paragraphIndex}>{paragraph}</p>
                    ))}
                  </section>
                ))}

                <div className="travel-blog-article-footer">
                  <span>Published by {selectedPost.author}</span>
                  <button onClick={shareArticle}>
                    Share This Story ↗
                  </button>
                </div>
              </div>

            </div>
          </div>

          <section className="travel-blog-related">
            <div className="travel-blog-related-heading">
              <span>KEEP EXPLORING</span>
              <h2>Related Stories</h2>
            </div>

            <div className="travel-blog-grid">
              {blogPosts
                .filter((post) => post.id !== selectedPost.id)
                .slice(0, 3)
                .map((post) => (
                  <article className="travel-blog-card" key={post.id}>
                    <button
                      className="travel-blog-card-image"
                      onClick={() => openArticle(post)}
                    >
                      <img src={post.image} alt={post.title} />
                      <span>{post.category}</span>
                    </button>

                    <div className="travel-blog-card-content">
                      <div className="travel-blog-card-meta">
                        <span>{post.date}</span>
                        <span>•</span>
                        <span>{post.readTime}</span>
                      </div>

                      <h3>{post.title}</h3>
                      <p>{post.excerpt}</p>

                      <button
                        className="travel-blog-card-link"
                        onClick={() => openArticle(post)}
                      >
                        Read More →
                      </button>
                    </div>
                  </article>
                ))}
            </div>

            <button
              className="travel-blog-all-articles"
              onClick={backToArticles}
            >
              View All Articles
            </button>
          </section>
        </article>
      )}

    </div>
  );
}
