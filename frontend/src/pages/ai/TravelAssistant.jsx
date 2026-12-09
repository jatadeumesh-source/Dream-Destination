
import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import "./TravelAssistant.css";

const suggestions = [
  "Suggest best places to visit in India",
  "Plan a 5-day Goa trip",
  "What is the best time to visit Manali?",
  "Suggest a luxury Rajasthan tour",
];

const initialMessages = [
  {
    id: 1,
    sender: "ai",
    text: "Namaste! Welcome to Dream Destination. 🌍",
    time: "Just now",
  },
  {
    id: 2,
    sender: "ai",
    text: "I'm your AI Travel Assistant. I can help you discover destinations, plan trips, explore travel experiences and answer your travel questions. Where would you like to go?",
    time: "Just now",
  },
];

const getAIResponse = (message) => {
  const text = message.toLowerCase();

  if (text.includes("goa")) {
    return "Goa is a wonderful destination! 🏖️ You can explore Baga Beach, Calangute Beach, Fort Aguada and Old Goa. For a 5-day trip, I recommend 2 days in North Goa, 2 days in South Goa and 1 day for local sightseeing.";
  }

  if (text.includes("manali")) {
    return "Manali is perfect for mountain lovers! 🏔️ Visit Solang Valley, Hadimba Temple, Mall Road and Atal Tunnel. October to February is great for snow experiences, while March to June offers pleasant weather.";
  }

  if (text.includes("rajasthan")) {
    return "Rajasthan offers a royal travel experience! 👑 Explore Jaipur, Udaipur, Jaisalmer and Jodhpur. You can enjoy heritage hotels, desert safaris, forts and traditional Rajasthani food.";
  }

  if (text.includes("budget")) {
    return "I can help you plan according to your budget. Consider accommodation, transport, food, sightseeing and shopping while estimating your trip cost. Tell me your destination, number of days and approximate budget.";
  }

  if (text.includes("best place") || text.includes("destination")) {
    return "India has amazing destinations! 🇮🇳 Consider Kashmir for mountains, Goa for beaches, Rajasthan for heritage, Kerala for nature and Meghalaya for beautiful landscapes. Which type of experience do you prefer?";
  }

  if (text.includes("weather") || text.includes("season")) {
    return "The best travel season depends on your destination. Generally, October to March is suitable for many parts of India. For hill stations and monsoon destinations, the ideal months can be different.";
  }

  if (text.includes("hello") || text.includes("hi") || text.includes("namaste")) {
    return "Hello! 👋 Welcome to Dream Destination. Tell me where you want to travel, and I'll help you explore your options!";
  }

  return "That's an interesting travel question! ✨ I can help you explore Indian destinations, trip ideas, travel seasons and itinerary suggestions. Could you share your destination or travel preferences in a little more detail?";
};

export default function TravelAssistant() {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const sendMessage = (message = input) => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || typing) return;

    const userMessage = {
      id: Date.now(),
      sender: "user",
      text: trimmedMessage,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setTyping(true);

    setTimeout(() => {
      const aiMessage = {
        id: Date.now() + 1,
        sender: "ai",
        text: getAIResponse(trimmedMessage),
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setMessages((prev) => [...prev, aiMessage]);
      setTyping(false);
    }, 1200);
  };

  const clearConversation = () => {
    setMessages(initialMessages);
    setTyping(false);
    setInput("");
  };

  return (
    <div className="travel-assistant-page">
      <div className="assistant-container">

        {/* Header */}
        <div className="assistant-heading">
          <div>
            <span className="assistant-eyebrow">YOUR PERSONAL TRAVEL COMPANION</span>
            <h1>AI Travel Assistant <span>✦</span></h1>
            <p>Ask anything about travel. Let's make your next journey unforgettable.</p>
          </div>

          <Link to="/ai-trip-planner" className="assistant-planner-link">
            <span>✈</span> Plan a Trip
          </Link>
        </div>

        {/* Chat Layout */}
        <div className="assistant-chat-layout">

          {/* Sidebar */}
          <aside className="assistant-sidebar">
            <div className="assistant-profile">
              <div className="assistant-avatar">✈</div>
              <div>
                <h3>Dream Assistant</h3>
                <span><i className="online-dot"></i> Online Demo</span>
              </div>
            </div>

            <div className="assistant-sidebar-divider"></div>

            <h4>QUICK PROMPTS</h4>

            <div className="assistant-quick-prompts">
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => sendMessage(suggestion)}
                  disabled={typing}
                >
                  <span>{["🌍", "🏖️", "🌤️", "👑"][index]}</span>
                  {suggestion}
                </button>
              ))}
            </div>

            <div className="assistant-sidebar-bottom">
              <div className="assistant-tip-icon">💡</div>
              <h4>Travel Tip</h4>
              <p>Share your budget, travel dates and interests to get more relevant trip suggestions.</p>
            </div>
          </aside>

          {/* Chat Window */}
          <section className="assistant-chat-window">

            <div className="assistant-chat-header">
              <div className="assistant-chat-title">
                <div className="assistant-small-avatar">✦</div>
                <div>
                  <h3>Travel Conversation</h3>
                  <p>Ask me anything about your next adventure</p>
                </div>
              </div>

              <button
                className="assistant-clear-btn"
                onClick={clearConversation}
                title="Clear conversation"
              >
                <span>↻</span> New Chat
              </button>
            </div>

            {/* Messages */}
            <div className="assistant-messages">
              <div className="assistant-date-label">TODAY</div>

              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`assistant-message-row ${message.sender === "user" ? "user-message-row" : ""}`}
                >
                  {message.sender === "ai" && (
                    <div className="assistant-message-avatar">✦</div>
                  )}

                  <div className={`assistant-message-content ${message.sender === "user" ? "user-message-content" : ""}`}>
                    <div className="assistant-sender-name">
                      {message.sender === "ai" ? "Dream Assistant" : "You"}
                    </div>

                    <div className="assistant-message-bubble">
                      {message.text}
                    </div>

                    <span className="assistant-message-time">{message.time}</span>
                  </div>

                  {message.sender === "user" && (
                    <div className="assistant-user-avatar">U</div>
                  )}
                </div>
              ))}

              {typing && (
                <div className="assistant-message-row">
                  <div className="assistant-message-avatar">✦</div>
                  <div className="assistant-message-content">
                    <div className="assistant-sender-name">Dream Assistant</div>
                    <div className="assistant-typing">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={chatEndRef}></div>
            </div>

            {/* Input */}
            <div className="assistant-input-area">
              <form
                className="assistant-input-box"
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
              >
                <input
                  type="text"
                  placeholder="Ask me about destinations, trips, budget..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={typing}
                />

                <button
                  type="submit"
                  disabled={!input.trim() || typing}
                  className="assistant-send-btn"
                >
                  ➤
                </button>
              </form>

              <p className="assistant-disclaimer">
                ✨ Demo assistant · Responses are predefined, not generated by a live AI model.
              </p>
            </div>

          </section>
        </div>
      </div>
    </div>
  );
}
