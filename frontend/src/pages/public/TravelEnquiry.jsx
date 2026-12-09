
import { useState } from "react";
import { Link } from "react-router-dom";
import "./TravelEnquiry.css";

export default function TravelEnquiry() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    destination: "",
    startDate: "",
    endDate: "",
    adults: "2",
    children: "0",
    budget: "",
    travelType: "",
    accommodation: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.startDate < today) {
      alert("Please select a valid future travel date.");
      return;
    }

    if (formData.endDate < formData.startDate) {
      alert("Return date cannot be earlier than departure date.");
      return;
    }

    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      destination: "",
      startDate: "",
      endDate: "",
      adults: "2",
      children: "0",
      budget: "",
      travelType: "",
      accommodation: "",
      message: "",
    });

    setSubmitted(false);
  };

  if (submitted) {
    return (
      <div className="enquiry-success-page">
        <div className="enquiry-success-card">
          <div className="enquiry-success-icon">✓</div>

          <span className="enquiry-label">ENQUIRY FORM COMPLETED</span>

          <h1>Thank You, {formData.name}!</h1>

          <p>
            Your travel enquiry has been completed successfully on this
            page. Your details are currently available only in this
            browser session.
          </p>

          <div className="enquiry-summary">
            <h3>Your Travel Summary</h3>
            <p><strong>Destination:</strong> {formData.destination}</p>
            <p><strong>Departure:</strong> {formData.startDate}</p>
            <p><strong>Return:</strong> {formData.endDate}</p>
            <p><strong>Travellers:</strong> {formData.adults} Adults, {formData.children} Children</p>
            <p><strong>Budget:</strong> {formData.budget}</p>
          </div>

          <p className="enquiry-demo-note">
            Note: This is a frontend demonstration. Your enquiry has not
            been sent to a server yet.
          </p>

          <div className="enquiry-success-actions">
            <button onClick={resetForm} className="enquiry-submit-btn">
              Create Another Enquiry
            </button>

            <Link to="/" className="enquiry-home-link">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="travel-enquiry-page">

      {/* HERO */}
      <section className="enquiry-hero">
        <div className="enquiry-hero-overlay"></div>

        <div className="enquiry-hero-content">
          <span>LET'S PLAN SOMETHING AMAZING</span>
          <h1>Plan Your Dream Journey</h1>
          <p>
            Tell us about your travel dreams. Let's create an unforgettable
            Indian travel experience together.
          </p>

          <div className="enquiry-breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Travel Enquiry</span>
          </div>
        </div>
      </section>

      {/* FORM SECTION */}
      <section className="enquiry-main section-container">

        <div className="enquiry-intro">
          <span className="home-section-label">YOUR JOURNEY STARTS HERE</span>
          <h2>Tell Us About Your Trip</h2>
          <p>
            Complete the details below so your travel requirements can
            be organized. Fields marked with * are required.
          </p>
        </div>

        <div className="enquiry-layout">

          {/* FORM */}
          <form className="enquiry-form" onSubmit={handleSubmit}>

            <div className="enquiry-form-section">
              <div className="enquiry-form-heading">
                <span>01</span>
                <div>
                  <h3>Personal Information</h3>
                  <p>Let us know how to contact you.</p>
                </div>
              </div>

              <div className="enquiry-field-grid">
                <div className="enquiry-field">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="enquiry-field">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    placeholder="example@email.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="enquiry-field">
                  <label>Mobile Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="10-digit mobile number"
                    pattern="[6-9][0-9]{9}"
                    maxLength="10"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="enquiry-form-section">
              <div className="enquiry-form-heading">
                <span>02</span>
                <div>
                  <h3>Destination & Travel Dates</h3>
                  <p>Where and when would you like to travel?</p>
                </div>
              </div>

              <div className="enquiry-field-grid">
                <div className="enquiry-field full-width">
                  <label>Preferred Destination *</label>
                  <select
                    name="destination"
                    value={formData.destination}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select your destination</option>
                    <option value="Goa">Goa</option>
                    <option value="Manali">Manali</option>
                    <option value="Kerala">Kerala</option>
                    <option value="Rajasthan">Rajasthan</option>
                    <option value="Ladakh">Ladakh</option>
                    <option value="Andaman">Andaman</option>
                    <option value="Kashmir">Kashmir</option>
                    <option value="Himachal Pradesh">Himachal Pradesh</option>
                    <option value="Other">Other / Not Decided</option>
                  </select>
                </div>

                <div className="enquiry-field">
                  <label>Departure Date *</label>
                  <input
                    type="date"
                    name="startDate"
                    min={today}
                    value={formData.startDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="enquiry-field">
                  <label>Return Date *</label>
                  <input
                    type="date"
                    name="endDate"
                    min={formData.startDate || today}
                    value={formData.endDate}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="enquiry-form-section">
              <div className="enquiry-form-heading">
                <span>03</span>
                <div>
                  <h3>Travellers & Budget</h3>
                  <p>Help us understand your travel group and budget.</p>
                </div>
              </div>

              <div className="enquiry-field-grid">
                <div className="enquiry-field">
                  <label>Adults *</label>
                  <select
                    name="adults"
                    value={formData.adults}
                    onChange={handleChange}
                    required
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => (
                      <option key={number} value={number}>
                        {number} {number === 1 ? "Adult" : "Adults"}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="enquiry-field">
                  <label>Children</label>
                  <select
                    name="children"
                    value={formData.children}
                    onChange={handleChange}
                  >
                    {[0, 1, 2, 3, 4, 5, 6].map((number) => (
                      <option key={number} value={number}>
                        {number} {number === 1 ? "Child" : "Children"}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="enquiry-field full-width">
                  <label>Estimated Budget Per Person *</label>
                  <select
                    name="budget"
                    value={formData.budget}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select your budget</option>
                    <option value="Below ₹10,000">Below ₹10,000</option>
                    <option value="₹10,000 - ₹20,000">₹10,000 - ₹20,000</option>
                    <option value="₹20,000 - ₹40,000">₹20,000 - ₹40,000</option>
                    <option value="₹40,000 - ₹60,000">₹40,000 - ₹60,000</option>
                    <option value="₹60,000 - ₹1,00,000">₹60,000 - ₹1,00,000</option>
                    <option value="Above ₹1,00,000">Above ₹1,00,000</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="enquiry-form-section">
              <div className="enquiry-form-heading">
                <span>04</span>
                <div>
                  <h3>Travel Preferences</h3>
                  <p>Customize your dream travel experience.</p>
                </div>
              </div>

              <div className="enquiry-field-grid">
                <div className="enquiry-field">
                  <label>Travel Type</label>
                  <select
                    name="travelType"
                    value={formData.travelType}
                    onChange={handleChange}
                  >
                    <option value="">Select travel type</option>
                    <option value="Family Trip">Family Trip</option>
                    <option value="Honeymoon">Honeymoon</option>
                    <option value="Adventure">Adventure</option>
                    <option value="Solo Travel">Solo Travel</option>
                    <option value="Friends Trip">Friends Trip</option>
                    <option value="Luxury Travel">Luxury Travel</option>
                  </select>
                </div>

                <div className="enquiry-field">
                  <label>Accommodation Preference</label>
                  <select
                    name="accommodation"
                    value={formData.accommodation}
                    onChange={handleChange}
                  >
                    <option value="">Select accommodation</option>
                    <option value="Standard">Standard</option>
                    <option value="Deluxe">Deluxe</option>
                    <option value="Premium">Premium</option>
                    <option value="Luxury">Luxury</option>
                  </select>
                </div>

                <div className="enquiry-field full-width">
                  <label>Additional Requirements</label>
                  <textarea
                    name="message"
                    rows="5"
                    placeholder="Tell us about your interests, preferred activities or special requirements..."
                    value={formData.message}
                    onChange={handleChange}
                  ></textarea>
                </div>
              </div>
            </div>

            <div className="enquiry-submit-area">
              <p>
                By submitting this form, you agree to share the information
                entered above for this enquiry.
              </p>

              <button type="submit" className="enquiry-submit-btn">
                Submit Travel Enquiry <span>→</span>
              </button>
            </div>
          </form>

          {/* SIDEBAR */}
          <aside className="enquiry-sidebar">
            <div className="enquiry-sidebar-card">
              <span className="enquiry-sidebar-label">DREAM DESTINATION</span>
              <h3>Every Great Journey Starts With A Plan.</h3>
              <p>
                Share your travel preferences and organize your next
                adventure across India.
              </p>

              <div className="enquiry-benefit">
                <span>✦</span>
                <div>
                  <strong>Personalized Planning</strong>
                  <small>Travel preferences that matter to you.</small>
                </div>
              </div>

              <div className="enquiry-benefit">
                <span>⌖</span>
                <div>
                  <strong>Beautiful Destinations</strong>
                  <small>Explore incredible places across India.</small>
                </div>
              </div>

              <div className="enquiry-benefit">
                <span>◇</span>
                <div>
                  <strong>Flexible Experiences</strong>
                  <small>Choose your travel style and budget.</small>
                </div>
              </div>
            </div>

            <div className="enquiry-help-card">
              <h3>Need Help?</h3>
              <p>Have questions about planning your journey?</p>
              <Link to="/contact-us">Contact Our Team →</Link>
            </div>

            <div className="enquiry-sidebar-image">
              <div>
                <span>DISCOVER INDIA</span>
                <h3>Make Memories That Last Forever.</h3>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
