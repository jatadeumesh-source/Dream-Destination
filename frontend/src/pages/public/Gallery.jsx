
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Gallery.css";

const galleryImages = [
  {
    id: 1,
    title: "Beautiful Beaches of Goa",
    category: "Beaches",
    location: "Goa",
    image:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 2,
    title: "Majestic Himalayan Mountains",
    category: "Mountains",
    location: "Himachal Pradesh",
    image:
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 3,
    title: "Backwaters of Kerala",
    category: "Nature",
    location: "Kerala",
    image:
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 4,
    title: "Royal Architecture of Rajasthan",
    category: "Heritage",
    location: "Rajasthan",
    image:
      "https://images.unsplash.com/photo-1599661046827-dacff0c0f09a?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 5,
    title: "Crystal Clear Mountain Lake",
    category: "Mountains",
    location: "Ladakh",
    image:
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 6,
    title: "Tropical Island Paradise",
    category: "Beaches",
    location: "Andaman",
    image:
      "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 7,
    title: "Green Valley Landscape",
    category: "Nature",
    location: "Meghalaya",
    image:
      "https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 8,
    title: "Historic Indian Palace",
    category: "Heritage",
    location: "Jaipur",
    image:
      "https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 9,
    title: "Mountain Road Adventure",
    category: "Adventure",
    location: "Spiti Valley",
    image:
      "https://images.unsplash.com/photo-1464278533981-50106e6176b1?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 10,
    title: "Sunset by the Ocean",
    category: "Beaches",
    location: "Gokarna",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 11,
    title: "Beautiful Green Hills",
    category: "Nature",
    location: "Munnar",
    image:
      "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=85"
  },
  {
    id: 12,
    title: "Ancient Indian Architecture",
    category: "Heritage",
    location: "Agra",
    image:
      "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=85"
  }
];

const categories = [
  "All",
  "Beaches",
  "Mountains",
  "Nature",
  "Heritage",
  "Adventure"
];

export default function Gallery() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedImage, setSelectedImage] = useState(null);

  const filteredImages =
    activeCategory === "All"
      ? galleryImages
      : galleryImages.filter(
          (item) => item.category === activeCategory
        );

  const closeLightbox = () => setSelectedImage(null);

  const showPrevious = () => {
    if (!selectedImage) return;

    const currentIndex = filteredImages.findIndex(
      (item) => item.id === selectedImage.id
    );

    const previousIndex =
      (currentIndex - 1 + filteredImages.length) %
      filteredImages.length;

    setSelectedImage(filteredImages[previousIndex]);
  };

  const showNext = () => {
    if (!selectedImage) return;

    const currentIndex = filteredImages.findIndex(
      (item) => item.id === selectedImage.id
    );

    const nextIndex = (currentIndex + 1) % filteredImages.length;

    setSelectedImage(filteredImages[nextIndex]);
  };

  useEffect(() => {
    if (!selectedImage) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedImage, filteredImages]);

  return (
    <div className="gallery-page">
      {/* Hero */}
      <section className="gallery-hero">
        <div className="gallery-hero-overlay"></div>

        <div className="gallery-hero-content">
          <span className="gallery-eyebrow">
            STORIES THROUGH LENSES
          </span>

          <h1>Explore the Beauty of India</h1>

          <p>
            Discover breathtaking landscapes, vibrant cultures
            and unforgettable moments from incredible destinations.
          </p>

          <div className="gallery-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Gallery</span>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="gallery-section">
        <div className="gallery-heading">
          <span className="gallery-label">OUR PHOTO COLLECTION</span>
          <h2>Every Picture Tells a Story</h2>
          <p>
            Get inspired by the beauty, culture and experiences
            waiting for you across India.
          </p>
        </div>

        {/* Filters */}
        <div className="gallery-filters">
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

        {/* Image Grid */}
        <div className="gallery-grid">
          {filteredImages.map((item, index) => (
            <button
              type="button"
              className={`gallery-card gallery-card-${(index % 6) + 1}`}
              key={item.id}
              onClick={() => setSelectedImage(item)}
              aria-label={`View ${item.title}`}
            >
              <img src={item.image} alt={item.title} loading="lazy" />

              <div className="gallery-card-overlay">
                <div>
                  <span>{item.category}</span>
                  <h3>{item.title}</h3>
                  <p>⌖ {item.location}</p>
                </div>

                <span className="gallery-zoom">↗</span>
              </div>
            </button>
          ))}
        </div>

        {filteredImages.length === 0 && (
          <div className="gallery-empty">
            No images found in this category.
          </div>
        )}

        <p className="gallery-image-count">
          Showing {filteredImages.length} photographs
        </p>
      </section>

      {/* Inspiration CTA */}
      <section className="gallery-cta">
        <div className="gallery-cta-content">
          <span>YOUR NEXT ADVENTURE STARTS HERE</span>
          <h2>Let These Views Inspire Your Next Journey</h2>
          <p>
            Discover destinations and find a travel experience
            that matches your dream.
          </p>

          <Link to="/destinations" className="gallery-cta-link">
            Explore Destinations <span>→</span>
          </Link>
        </div>
      </section>

      {/* Lightbox */}
      {selectedImage && (
        <div
          className="gallery-lightbox"
          onClick={closeLightbox}
          role="presentation"
        >
          <button
            type="button"
            className="gallery-lightbox-close"
            onClick={closeLightbox}
            aria-label="Close image"
          >
            ×
          </button>

          <button
            type="button"
            className="gallery-lightbox-arrow gallery-prev"
            onClick={(event) => {
              event.stopPropagation();
              showPrevious();
            }}
            aria-label="Previous image"
          >
            ‹
          </button>

          <div
            className="gallery-lightbox-content"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={selectedImage.image}
              alt={selectedImage.title}
            />

            <div className="gallery-lightbox-info">
              <div>
                <span>{selectedImage.category}</span>
                <h3>{selectedImage.title}</h3>
                <p>{selectedImage.location}, India</p>
              </div>

              <span>
                {filteredImages.findIndex(
                  (item) => item.id === selectedImage.id
                ) + 1}{" "}
                / {filteredImages.length}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="gallery-lightbox-arrow gallery-next"
            onClick={(event) => {
              event.stopPropagation();
              showNext();
            }}
            aria-label="Next image"
          >
            ›
          </button>
        </div>
      )}
    </div>
  );
}
