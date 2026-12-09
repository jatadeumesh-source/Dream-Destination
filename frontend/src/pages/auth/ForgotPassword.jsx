
import { useState } from "react";
import { Link } from "react-router-dom";
import "./ForgotPassword.css";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const trimmedEmail = email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setMessage("Please enter a valid email address.");
      setMessageType("error");
      return;
    }

    setMessage(
      "Your request is valid! OTP email functionality will be connected through the backend."
    );
    setMessageType("success");
  };

  return (
    <section className="forgot-page">
      <div className="forgot-background" />

      <div className="forgot-container">
        <div className="forgot-info">
          <Link to="/" className="forgot-brand">
            <span className="forgot-brand-icon">✦</span>
            Dream Destination
          </Link>

          <div className="forgot-info-content">
            <span className="forgot-eyebrow">ACCOUNT RECOVERY</span>
            <h1>Let's get you<br />back on track.</h1>
            <p>
              Don't worry! It happens. Follow a few simple steps
              to regain access to your Dream Destination account.
            </p>

            <div className="forgot-benefits">
              <div><span>✓</span> Secure password recovery</div>
              <div><span>✓</span> Email-based OTP verification</div>
              <div><span>✓</span> Create a new password</div>
            </div>
          </div>

          <p className="forgot-info-footer">
            Discover India. Experience Your Dream.
          </p>
        </div>

        <div className="forgot-form-panel">
          <div className="forgot-icon-circle">✉</div>

          <div className="forgot-form-heading">
            <span className="forgot-small-label">FORGOT PASSWORD</span>
            <h2>Reset Your Password</h2>
            <p>
              Enter the email address linked to your account.
              We'll use it to send your password reset OTP.
            </p>
          </div>

          <form className="forgot-form" onSubmit={handleSubmit}>
            <div className="forgot-field">
              <label htmlFor="forgotEmail">Registered Email Address</label>
              <input
                id="forgotEmail"
                type="email"
                placeholder="example@email.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setMessage("");
                }}
                autoComplete="email"
                required
              />
            </div>

            {message && (
              <div className={`forgot-message ${messageType}`}>
                {message}
              </div>
            )}

            <button type="submit" className="forgot-submit">
              Send Reset OTP <span>→</span>
            </button>
          </form>

          <div className="forgot-back-link">
            <Link to="/login">← Back to Sign In</Link>
          </div>

          <div className="forgot-help">
            <span>Need help?</span>
            <Link to="/contact-us">Contact Support</Link>
          </div>

          <p className="forgot-security-note">
            Your account information is protected.
          </p>
        </div>
      </div>
    </section>
  );
}
