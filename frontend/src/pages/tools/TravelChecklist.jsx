
import { useState } from "react";
import "./TravelChecklist.css";

const initialChecklist = [
  {
    id: "documents",
    title: "Travel Documents",
    icon: "📄",
    description: "Important documents for your journey",
    items: [
      { id: 1, text: "Aadhaar Card / Identity Proof" },
      { id: 2, text: "Driving Licence (if required)" },
      { id: 3, text: "Flight / Train Tickets" },
      { id: 4, text: "Hotel Booking Confirmation" },
      { id: 5, text: "Travel Insurance Documents" },
      { id: 6, text: "Emergency Contact Details" },
    ],
  },
  {
    id: "packing",
    title: "Clothing & Packing",
    icon: "🧳",
    description: "Pack clothes and personal essentials",
    items: [
      { id: 7, text: "Comfortable Clothes" },
      { id: 8, text: "Extra Pair of Shoes" },
      { id: 9, text: "Sleepwear & Innerwear" },
      { id: 10, text: "Jacket / Weather-appropriate Clothing" },
      { id: 11, text: "Sunglasses & Cap" },
      { id: 12, text: "Extra Bag for Used Clothes" },
    ],
  },
  {
    id: "essentials",
    title: "Travel Essentials",
    icon: "🎒",
    description: "Things you may need during your trip",
    items: [
      { id: 13, text: "Mobile Phone & Charger" },
      { id: 14, text: "Power Bank" },
      { id: 15, text: "Headphones / Earphones" },
      { id: 16, text: "Water Bottle" },
      { id: 17, text: "Toiletries & Personal Care Items" },
      { id: 18, text: "Sunscreen & Hand Sanitizer" },
    ],
  },
  {
    id: "health",
    title: "Health & Safety",
    icon: "🩺",
    description: "Prepare for a safe and comfortable trip",
    items: [
      { id: 19, text: "Personal Medicines" },
      { id: 20, text: "Basic First Aid Kit" },
      { id: 21, text: "Prescription (if required)" },
      { id: 22, text: "Emergency Phone Numbers" },
      { id: 23, text: "Check Weather Forecast" },
      { id: 24, text: "Share Travel Plan with Family" },
    ],
  },
  {
    id: "before",
    title: "Before You Leave",
    icon: "🏠",
    description: "Final checks before starting your journey",
    items: [
      { id: 25, text: "Confirm Travel Reservations" },
      { id: 26, text: "Check Travel Dates & Timings" },
      { id: 27, text: "Arrange Local Transportation" },
      { id: 28, text: "Charge All Electronic Devices" },
      { id: 29, text: "Secure Home & Switch Off Appliances" },
      { id: 30, text: "Keep Some Cash & Payment Cards" },
    ],
  },
];

const STORAGE_KEY = "dreamDestinationTravelChecklist";

function getSavedChecklist() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

function TravelChecklist() {
  const [checkedItems, setCheckedItems] = useState(getSavedChecklist);

  const allItems = initialChecklist.flatMap((category) => category.items);
  const totalItems = allItems.length;
  const completedItems = allItems.filter(
    (item) => checkedItems[item.id]
  ).length;

  const progress = Math.round((completedItems / totalItems) * 100);

  const toggleItem = (itemId) => {
    setCheckedItems((previous) => {
      const updated = {
        ...previous,
        [itemId]: !previous[itemId],
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const resetChecklist = () => {
    setCheckedItems({});
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <div className="travel-checklist-page">
      <section className="checklist-hero">
        <div className="checklist-hero-content">
          <span className="checklist-eyebrow">SMART TRAVEL TOOLS</span>
          <h1>Your Travel Checklist</h1>
          <p>
            Prepare for your next adventure with a simple checklist.
            Stay organized and never forget your travel essentials.
          </p>
        </div>
      </section>

      <section className="checklist-main">
        <div className="checklist-progress-card">
          <div className="checklist-progress-top">
            <div>
              <span className="checklist-small-label">YOUR PREPARATION</span>
              <h2>Trip Readiness</h2>
              <p>
                {completedItems} of {totalItems} tasks completed
              </p>
            </div>

            <div className="checklist-progress-circle">
              <strong>{progress}%</strong>
            </div>
          </div>

          <div className="checklist-progress-track">
            <div
              className="checklist-progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          <div className="checklist-progress-bottom">
            <span>Keep checking off your tasks!</span>
            <button type="button" onClick={resetChecklist}>
              ↻ Reset Checklist
            </button>
          </div>
        </div>

        {progress === 100 && (
          <div className="checklist-success">
            <span>🎉</span>
            <div>
              <strong>You're ready to travel!</strong>
              <p>All checklist items have been completed.</p>
            </div>
          </div>
        )}

        <div className="checklist-grid">
          {initialChecklist.map((category) => {
            const categoryCompleted = category.items.filter(
              (item) => checkedItems[item.id]
            ).length;

            return (
              <div className="checklist-category-card" key={category.id}>
                <div className="checklist-category-heading">
                  <div className="checklist-category-icon">
                    {category.icon}
                  </div>

                  <div className="checklist-category-title">
                    <h3>{category.title}</h3>
                    <p>{category.description}</p>
                  </div>

                  <span className="category-count">
                    {categoryCompleted}/{category.items.length}
                  </span>
                </div>

                <div className="checklist-items">
                  {category.items.map((item) => (
                    <label
                      className={`checklist-item ${
                        checkedItems[item.id] ? "completed" : ""
                      }`}
                      key={item.id}
                    >
                      <input
                        type="checkbox"
                        checked={!!checkedItems[item.id]}
                        onChange={() => toggleItem(item.id)}
                      />
                      <span className="custom-checkbox">
                        {checkedItems[item.id] ? "✓" : ""}
                      </span>
                      <span className="checklist-item-text">
                        {item.text}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="checklist-footer-tip">
          <span>💡</span>
          <div>
            <strong>Travel Tip</strong>
            <p>
              Customize your preparation by checking the items that
              are relevant to your journey. Your progress is saved
              automatically in this browser.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default TravelChecklist;
