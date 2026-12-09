
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Register.css";

export default function Register() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setMessage("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.fullName.trim().length < 3) {
      setMessage("Please enter your full name (at least 3 characters).");
      setMessageType("error");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setMessage("Please enter a valid email address.");
      setMessageType("error");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      setMessage("Please enter a valid 10-digit Indian mobile number.");
      setMessageType("error");
      return;
    }

    if (formData.password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      setMessageType("error");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setMessage("Password and Confirm Password do not match.");
      setMessageType("error");
      return;
    }

    if (!agreeTerms) {
      setMessage("Please accept the Terms & Conditions.");
      setMessageType("error");
      return;
    }

    setMessage("Form validation successful! Backend registration API will be connected next.");
    setMessageType("success");
  };

  return (
    <section className="register-page">
      <div className="register-background" />

      <div className="register-container">
        <div className="register-info">
          <Link to="/" className="register-brand">
            <span className="brand-icon">✦</span>
            Dream Destination
          </Link>

          <div className="register-info-content">
            <span className="register-eyebrow">YOUR JOURNEY BEGINS HERE</span>
            <h1>Discover India.<br />Experience Your Dream.</h1>
            <p>
              Create your account and start planning unforgettable journeys
              across the incredible destinations of India.
            </p>

            <div className="register-benefits">
              <div><span>✓</span> Plan your dream trips</div>
              <div><span>✓</span> Save your favourite destinations</div>
              <div><span>✓</span> Manage your bookings in one place</div>
            </div>
          </div>

          <p className="register-info-footer">
            Discover India. Experience Your Dream.
          </p>
        </div>

        <div className="register-form-panel">
          <div className="register-form-heading">
            <span className="register-small-label">CREATE YOUR ACCOUNT</span>
            <h2>Join Dream Destination</h2>
            <p>Enter your details to get started.</p>
          </div>

          <form onSubmit={handleSubmit} className="register-form">
            <div className="register-field">
              <label htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                type="text"
                name="fullName"
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>

            <div className="register-field">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                name="email"
                placeholder="example@email.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="register-field">
              <label htmlFor="phone">Mobile Number</label>
              <input
                id="phone"
                type="tel"
                name="phone"
                placeholder="10-digit mobile number"
                value={formData.phone}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "").slice(0, 10);
                  setFormData((prev) => ({ ...prev, phone: value }));
                  setMessage("");
                }}
                autoComplete="tel"
                maxLength={10}
                required
              />
            </div>

            <div className="register-field">
              <label htmlFor="password">Password</label>
              <div className="register-password-wrap">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="register-toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <small>Use at least 8 characters.</small>
            </div>

            <div className="register-field">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div className="register-password-wrap">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Enter your password again"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="register-toggle-password"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <label className="register-terms">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
              />
              <span>
                I agree to the <Link to="/terms">Terms & Conditions</Link> and{" "}
                <Link to="/privacy-policy">Privacy Policy</Link>.
              </span>
            </label>

            {message && (
              <div className={`register-message ${messageType}`}>
                {message}
              </div>
            )}

            <button type="submit" className="register-submit">
              Create Account <span>→</span>
            </button>
          </form>

          <div className="register-login-link">
            Already have an account? <Link to="/login">Sign In</Link>
          </div>

          <p className="register-security-note">
            Your account details will be handled securely.
          </p>
        </div>
      </div>
    </section>
  );
}
