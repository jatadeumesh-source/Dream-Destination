
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Login.css";

export default function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setMessage("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const emailOrPhone = formData.email.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailOrPhone);
    const isPhone = /^[6-9]\d{9}$/.test(emailOrPhone);

    if (!isEmail && !isPhone) {
      setMessage("Please enter a valid email address or 10-digit mobile number.");
      setMessageType("error");
      return;
    }

    if (formData.password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      setMessageType("error");
      return;
    }

    setMessage(
      "Form validation successful! Login API will be connected through the backend."
    );
    setMessageType("success");
  };

  return (
    <section className="login-page">
      <div className="login-background" />

      <div className="login-container">
        <div className="login-info">
          <Link to="/" className="login-brand">
            <span className="login-brand-icon">✦</span>
            Dream Destination
          </Link>

          <div className="login-info-content">
            <span className="login-eyebrow">WELCOME BACK</span>
            <h1>Your next<br />adventure awaits.</h1>
            <p>
              Sign in to continue planning your journey and discover
              extraordinary places across India.
            </p>

            <div className="login-highlights">
              <div><span>✓</span> Access your travel dashboard</div>
              <div><span>✓</span> Manage your trips and bookings</div>
              <div><span>✓</span> Save your favourite destinations</div>
            </div>
          </div>

          <p className="login-info-footer">
            Discover India. Experience Your Dream.
          </p>
        </div>

        <div className="login-form-panel">
          <div className="login-form-heading">
            <span className="login-small-label">YOUR ACCOUNT</span>
            <h2>Sign In</h2>
            <p>Enter your account details to continue.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-field">
              <label htmlFor="loginEmail">Email Address or Mobile Number</label>
              <input
                id="loginEmail"
                type="text"
                name="email"
                placeholder="Enter email or mobile number"
                value={formData.email}
                onChange={handleChange}
                autoComplete="username"
                required
              />
            </div>

            <div className="login-field">
              <label htmlFor="loginPassword">Password</label>
              <div className="login-password-wrap">
                <input
                  id="loginPassword"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="login-toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="login-options">
              <label className="login-remember">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>

              <Link to="/forgot-password" className="login-forgot-link">
                Forgot Password?
              </Link>
            </div>

            {message && (
              <div className={`login-message ${messageType}`}>
                {message}
              </div>
            )}

            <button type="submit" className="login-submit">
              Sign In <span>→</span>
            </button>
          </form>

          <div className="login-register-link">
            Don't have an account? <Link to="/register">Create Account</Link>
          </div>

          <div className="login-divider">
            <span>SECURE ACCOUNT ACCESS</span>
          </div>

          <p className="login-security-note">
            Your account information is protected.
          </p>
        </div>
      </div>
    </section>
  );
}
