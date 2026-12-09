
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./Notifications.css";

const initialNotifications = [
  {
    id: 1,
    title: "Booking Confirmed!",
    message:
      "Your Goa Beach Escape booking has been confirmed. Get ready for an amazing trip!",
    category: "Bookings",
    date: "05 Dec 2026",
    time: "10:30 AM",
    read: false,
    icon: "✈️",
    bookingId: "DD-BK-2026-001",
    link: "/user/bookings/DD-BK-2026-001",
  },
  {
    id: 2,
    title: "Payment Received",
    message:
      "Your payment of ₹12,500 has been successfully received for your Goa trip.",
    category: "Payments",
    date: "04 Dec 2026",
    time: "04:15 PM",
    read: false,
    icon: "💳",
    link: "/user/bookings",
  },
  {
    id: 3,
    title: "Your Trip Is Coming Soon",
    message:
      "Your Manali adventure is approaching. Please review your travel checklist before departure.",
    category: "Travel",
    date: "03 Dec 2026",
    time: "09:00 AM",
    read: false,
    icon: "🏔️",
    link: "/user/trips",
  },
  {
    id: 4,
    title: "Special Winter Offer",
    message:
      "Enjoy exciting savings on selected winter holiday packages. Explore your next destination!",
    category: "Offers",
    date: "02 Dec 2026",
    time: "11:45 AM",
    read: true,
    icon: "🎁",
    link: "/offers",
  },
  {
    id: 5,
    title: "Booking Status Updated",
    message:
      "Your Manali Mountain Retreat booking status has been updated successfully.",
    category: "Bookings",
    date: "01 Dec 2026",
    time: "02:20 PM",
    read: true,
    icon: "📋",
    link: "/user/bookings",
  },
  {
    id: 6,
    title: "Payment Reminder",
    message:
      "A remaining balance is pending for your upcoming Manali booking. Check your booking details.",
    category: "Payments",
    date: "29 Nov 2026",
    time: "01:10 PM",
    read: true,
    icon: "🔔",
    link: "/user/bookings",
  },
  {
    id: 7,
    title: "Travel Review Reminder",
    message:
      "We hope you enjoyed your Jaipur trip! Share your experience and help other travellers.",
    category: "Travel",
    date: "27 Nov 2026",
    time: "10:00 AM",
    read: true,
    icon: "⭐",
    link: "/user/reviews",
  },
  {
    id: 8,
    title: "Welcome to Dream Destination",
    message:
      "Thank you for joining us. Start exploring beautiful destinations across India.",
    category: "Offers",
    date: "20 Nov 2026",
    time: "08:30 AM",
    read: true,
    icon: "🌍",
    link: "/destinations",
  },
];

const filters = ["All", "Unread", "Bookings", "Payments", "Travel", "Offers"];

export default function Notifications() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");

  const unreadCount = notifications.filter((item) => !item.read).length;

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      const matchesFilter =
        activeFilter === "All"
          ? true
          : activeFilter === "Unread"
            ? !item.read
            : item.category === activeFilter;

      const searchText = search.trim().toLowerCase();
      const matchesSearch =
        !searchText ||
        item.title.toLowerCase().includes(searchText) ||
        item.message.toLowerCase().includes(searchText) ||
        item.category.toLowerCase().includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [notifications, activeFilter, search]);

  const markAsRead = (id) => {
    setNotifications((current) =>
      current.map((item) =>
        item.id === id ? { ...item, read: !item.read } : item
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications((current) =>
      current.map((item) => ({ ...item, read: true }))
    );
  };

  const deleteNotification = (id) => {
    setNotifications((current) => current.filter((item) => item.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  return (
    <div className="notifications-page">
      <div className="notifications-hero">
        <div className="notifications-hero-content">
          <div className="notifications-breadcrumb">
            <Link to="/user/dashboard">Dashboard</Link>
            <span>/</span>
            <span>Notifications</span>
          </div>

          <div className="notifications-heading-row">
            <div>
              <span className="notifications-eyebrow">
                YOUR TRAVEL UPDATES
              </span>
              <h1>Notifications</h1>
              <p>
                Stay updated with your bookings, payments and travel
                experiences.
              </p>
            </div>

            <div className="notification-hero-icon">🔔</div>
          </div>
        </div>
      </div>

      <div className="notifications-container">
        <div className="notification-stats">
          <div className="notification-stat-card">
            <div className="notification-stat-icon total-icon">📩</div>
            <div>
              <span>Total Notifications</span>
              <h3>{notifications.length}</h3>
            </div>
          </div>

          <div className="notification-stat-card">
            <div className="notification-stat-icon unread-icon">🔵</div>
            <div>
              <span>Unread Notifications</span>
              <h3>{unreadCount}</h3>
            </div>
          </div>

          <div className="notification-stat-card">
            <div className="notification-stat-icon booking-icon">✈️</div>
            <div>
              <span>Booking Updates</span>
              <h3>
                {
                  notifications.filter(
                    (item) => item.category === "Bookings"
                  ).length
                }
              </h3>
            </div>
          </div>

          <div className="notification-stat-card">
            <div className="notification-stat-icon payment-icon">💳</div>
            <div>
              <span>Payment Updates</span>
              <h3>
                {
                  notifications.filter(
                    (item) => item.category === "Payments"
                  ).length
                }
              </h3>
            </div>
          </div>
        </div>

        <section className="notifications-panel">
          <div className="notifications-panel-header">
            <div>
              <h2>All Updates</h2>
              <p>
                You have <strong>{unreadCount} unread</strong> notifications
              </p>
            </div>

            <div className="notification-header-actions">
              <button
                className="notification-mark-all"
                onClick={markAllAsRead}
                disabled={unreadCount === 0}
              >
                ✓ Mark all as read
              </button>

              <button
                className="notification-clear-all"
                onClick={clearAllNotifications}
                disabled={notifications.length === 0}
              >
                Clear all
              </button>
            </div>
          </div>

          <div className="notifications-toolbar">
            <div className="notification-filters">
              {filters.map((filter) => (
                <button
                  key={filter}
                  className={`notification-filter ${
                    activeFilter === filter ? "active" : ""
                  }`}
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}
                  {filter === "Unread" && unreadCount > 0 && (
                    <span className="filter-count">{unreadCount}</span>
                  )}
                </button>
              ))}
            </div>

            <div className="notification-search">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search notifications..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          <div className="notification-list">
            {filteredNotifications.length > 0 ? (
              filteredNotifications.map((item) => (
                <article
                  className={`notification-item ${
                    !item.read ? "notification-unread" : ""
                  }`}
                  key={item.id}
                >
                  <div className={`notification-item-icon ${item.category.toLowerCase()}`}>
                    {item.icon}
                  </div>

                  <div className="notification-item-content">
                    <div className="notification-title-row">
                      <h3>{item.title}</h3>
                      {!item.read && (
                        <span className="notification-new-badge">NEW</span>
                      )}
                    </div>

                    <p>{item.message}</p>

                    <div className="notification-meta">
                      <span className="notification-category">
                        {item.category}
                      </span>
                      <span>•</span>
                      <span>{item.date}</span>
                      <span>•</span>
                      <span>{item.time}</span>
                    </div>

                    <div className="notification-item-actions">
                      <Link to={item.link} className="notification-view-link">
                        View details →
                      </Link>

                      <button onClick={() => markAsRead(item.id)}>
                        {item.read ? "Mark as unread" : "Mark as read"}
                      </button>

                      <button
                        className="notification-delete"
                        onClick={() => deleteNotification(item.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  {!item.read && (
                    <span className="notification-unread-dot" />
                  )}
                </article>
              ))
            ) : (
              <div className="notification-empty">
                <div>🔕</div>
                <h3>No notifications found</h3>
                <p>
                  {search
                    ? "Try another search term."
                    : "There are no notifications in this category right now."}
                </p>
                {(activeFilter !== "All" || search) && (
                  <button
                    onClick={() => {
                      setActiveFilter("All");
                      setSearch("");
                    }}
                  >
                    Show all notifications
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="notifications-footer">
            Showing {filteredNotifications.length} of {notifications.length}{" "}
            notifications
          </div>
        </section>

        <div className="notification-help-card">
          <div className="notification-help-icon">💬</div>
          <div>
            <h3>Need help with your trip?</h3>
            <p>
              Our travel support team is here to help you with your questions.
            </p>
          </div>
          <Link to="/contact-us">Contact Support →</Link>
        </div>
      </div>
    </div>
  );
}
