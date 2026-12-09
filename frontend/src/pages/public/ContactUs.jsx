
import { useState } from "react";
import { Link } from "react-router-dom";
import { useToast } from "../../context/ToastContext";
import "./ContactUs.css";

export default function ContactUs() {
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: ""
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: ""
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Please enter your full name.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Please enter your email address.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Please enter your phone number.";
    } else if (!/^[6-9]\d{9}$/.test(formData.phone.trim())) {
      newErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }

    if (!formData.subject) {
      newErrors.subject = "Please select a subject.";
    }

    if (!formData.message.trim()) {
      newErrors.message = "Please enter your message.";
    } else if (formData.message.trim().length < 10) {
      newErrors.message = "Message must contain at least 10 characters.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showToast("Please correct the highlighted fields.", "warning");
      return;
    }

    setIsSubmitting(true);

    // Frontend demo only. Backend submission will be connected later.
    const enquiry = {
      ...formData,
      submittedAt: new Date().toISOString()
    };

    console.log("Contact enquiry:", enquiry);

    showToast(
      "Your form is valid! Backend submission will be enabled soon.",
      "success"
    );

    setFormData({
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: ""
    });

    setIsSubmitting(false);
  };

  return (
    <div className="contact-page">

      {/* Hero */}
      <section className="contact-hero">
        <div className="contact-hero-overlay">
          <div className="contact-hero-content">
            <span className="contact-eyebrow">
              WE WOULD LOVE TO HEAR FROM YOU
            </span>

            <h1>
              Let's Start a
              <br />
              Conversation.
            </h1>

            <p>
              Have a travel question or need help planning your
              next journey? We are here to help you take the
              first step.
            </p>

            <a href="#contact-main" className="contact-hero-link">
              Get In Touch <span>→</span>
            </a>
          </div>
        </div>
      </section>

      {/* Intro */}
      <section className="contact-intro">
        <span className="contact-section-label">
          CONTACT DREAM DESTINATION
        </span>

        <h2>How Can We Help You?</h2>

        <p>
          Whether you are exploring destinations, planning a
          holiday or looking for travel assistance, send us
          your enquiry.
        </p>
      </section>

      {/* Contact Main */}
      <section className="contact-main" id="contact-main">

        {/* Information */}
        <div className="contact-info">
          <span className="contact-info-label">
            GET IN TOUCH
          </span>

          <h2>
            We'd Love to
            <span> Connect With You.</span>
          </h2>

          <p className="contact-info-description">
            Share your travel ideas, questions or requirements.
            Our contact form is the easiest way to reach us.
          </p>

          <div className="contact-info-item">
            <div className="contact-info-icon">✉</div>
            <div>
              <h3>Email</h3>
              <p>Use the contact form to send us an enquiry.</p>
            </div>
          </div>

          <div className="contact-info-item">
            <div className="contact-info-icon">⌖</div>
            <div>
              <h3>Explore India</h3>
              <p>Discover destinations across incredible India.</p>
            </div>
          </div>

          <div className="contact-info-item">
            <div className="contact-info-icon">◷</div>
            <div>
              <h3>Enquiry Support</h3>
              <p>Share your requirements and travel questions with us.</p>
            </div>
          </div>

          <div className="contact-info-note">
            <strong>Have a trip in mind?</strong>
            <p>
              Tell us where you want to go and what kind of
              experience you are looking for.
            </p>
            <Link to="/travel-enquiry">
              Plan Your Trip →
            </Link>
          </div>
        </div>

        {/* Contact Form */}
        <div className="contact-form-container">
          <div className="contact-form-heading">
            <span>WRITE TO US</span>
            <h2>Send Us a Message</h2>
            <p>
              Fill in the details below. All fields are required.
            </p>
          </div>

          <form className="contact-form" onSubmit={handleSubmit} noValidate>

            <div className="contact-form-row">
              <div className="contact-field">
                <label htmlFor="contact-name">Full Name *</label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && (
                  <small className="contact-error">{errors.name}</small>
                )}
              </div>

              <div className="contact-field">
                <label htmlFor="contact-email">Email Address *</label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  placeholder="example@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && (
                  <small className="contact-error">{errors.email}</small>
                )}
              </div>
            </div>

            <div className="contact-form-row">
              <div className="contact-field">
                <label htmlFor="contact-phone">Mobile Number *</label>
                <input
                  id="contact-phone"
                  type="tel"
                  name="phone"
                  placeholder="10-digit mobile number"
                  maxLength={10}
                  value={formData.phone}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.phone)}
                />
                {errors.phone && (
                  <small className="contact-error">{errors.phone}</small>
                )}
              </div>

              <div className="contact-field">
                <label htmlFor="contact-subject">Subject *</label>
                <select
                  id="contact-subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.subject)}
                >
                  <option value="">Select a subject</option>
                  <option value="General Enquiry">General Enquiry</option>
                  <option value="Tour Packages">Tour Packages</option>
                  <option value="Destination Information">Destination Information</option>
                  <option value="Booking Assistance">Booking Assistance</option>
                  <option value="AI Travel Planner">AI Travel Planner</option>
                  <option value="Other">Other</option>
                </select>
                {errors.subject && (
                  <small className="contact-error">{errors.subject}</small>
                )}
              </div>
            </div>

            <div className="contact-field">
              <label htmlFor="contact-message">Your Message *</label>
              <textarea
                id="contact-message"
                name="message"
                rows="6"
                placeholder="Tell us how we can help you..."
                value={formData.message}
                onChange={handleChange}
                aria-invalid={Boolean(errors.message)}
              />
              {errors.message && (
                <small className="contact-error">{errors.message}</small>
              )}
            </div>

            <button
              type="submit"
              className="contact-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Submitting..." : "Send Message"}
              <span>→</span>
            </button>

            <p className="contact-form-note">
              Your information is used only for handling this enquiry.
            </p>
          </form>
        </div>
      </section>

      {/* Help Section */}
      <section className="contact-help">
        <div>
          <span className="contact-section-label">
            NEED MORE INFORMATION?
          </span>

          <h2>Looking for Quick Answers?</h2>

          <p>
            Visit our frequently asked questions page for
            information about travel planning and our services.
          </p>

          <Link to="/faq" className="contact-help-link">
            Visit FAQs →
          </Link>
        </div>
      </section>

    </div>
  );
}
