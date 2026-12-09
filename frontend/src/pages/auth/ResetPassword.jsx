
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import "./ResetPassword.css";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [formData, setFormData] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setMessage("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (formData.newPassword.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      setMessageType("error");
      return;
    }

    if (!/[A-Z]/.test(formData.newPassword)) {
      setMessage("Password must contain at least one uppercase letter.");
      setMessageType("error");
      return;
    }

    if (!/[a-z]/.test(formData.newPassword)) {
      setMessage("Password must contain at least one lowercase letter.");
      setMessageType("error");
      return;
    }

    if (!/[0-9]/.test(formData.newPassword)) {
      setMessage("Password must contain at least one number.");
      setMessageType("error");
      return;
    }

    if (!/[^A-Za-z0-9]/.test(formData.newPassword)) {
      setMessage("Password must contain at least one special character.");
      setMessageType("error");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setMessage("New Password and Confirm Password do not match.");
      setMessageType("error");
      return;
    }

    if (!token) {
      setMessage("A valid password reset token is required. Please request a new OTP.");
      setMessageType("error");
      return;
    }

    setMessage(
      "Password validation successful! Backend password reset API will be connected next."
    );
    setMessageType("success");
  };

  return (
    <section className="reset-page">
      <div className="reset-background" />

      <div className="reset-container">
        <div className="reset-info">
          <Link to="/" className="reset-brand">
            <span className="reset-brand-icon">✦</span>
            Dream Destination
          </Link>

          <div className="reset-info-content">
            <span className="reset-eyebrow">ACCOUNT SECURITY</span>
            <h1>A fresh start<br />begins here.</h1>
            <p>
              Create a strong new password to protect your account
              and continue exploring incredible destinations across India.
            </p>

            <div className="reset-benefits">
              <div><span>✓</span> Use a strong password</div>
              <div><span>✓</span> Keep your account protected</div>
              <div><span>✓</span> Continue your travel journey</div>
            </div>
          </div>

          <p className="reset-info-footer">
            Discover India. Experience Your Dream.
          </p>
        </div>

        <div className="reset-form-panel">
          <div className="reset-icon-circle">🔒</div>

          <div className="reset-form-heading">
            <span className="reset-small-label">RESET PASSWORD</span>
            <h2>Create New Password</h2>
            <p>Enter your new password below and confirm it.</p>
          </div>

          <form className="reset-form" onSubmit={handleSubmit}>
            <div className="reset-field">
              <label htmlFor="newPassword">New Password</label>
              <div className="reset-password-wrap">
                <input
                  id="newPassword"
                  type={showPassword ? "text" : "password"}
                  name="newPassword"
                  placeholder="Enter new password"
                  value={formData.newPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="reset-toggle-password"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="reset-password-rules">
              <p>Password must contain:</p>
              <ul>
                <li>At least 8 characters</li>
                <li>One uppercase and one lowercase letter</li>
                <li>At least one number</li>
                <li>At least one special character</li>
              </ul>
            </div>

            <div className="reset-field">
              <label htmlFor="confirmPassword">Confirm New Password</label>
              <div className="reset-password-wrap">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Enter new password again"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="reset-toggle-password"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {message && (
              <div className={`reset-message ${messageType}`}>
                {message}
              </div>
            )}

            <button type="submit" className="reset-submit">
              Reset Password <span>→</span>
            </button>
          </form>

          <div className="reset-back-link">
            <Link to="/login">← Back to Sign In</Link>
          </div>

          <p className="reset-security-note">
            Keep your password private and secure.
          </p>
        </div>
      </div>
    </section>
  );
}
