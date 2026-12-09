
import { useState } from "react";
import { Link } from "react-router-dom";
import "./ChangePassword.css";

export default function ChangePassword() {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [show, setShow] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const updateField = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
    setSuccess("");
  };

  const togglePassword = (key) => {
    setShow({ ...show, [key]: !show[key] });
  };

  const strength = [
    form.newPassword.length >= 8,
    /[A-Z]/.test(form.newPassword),
    /[a-z]/.test(form.newPassword),
    /\d/.test(form.newPassword),
    /[^A-Za-z0-9]/.test(form.newPassword),
  ].filter(Boolean).length;

  const validate = () => {
    const nextErrors = {};

    if (!form.currentPassword) {
      nextErrors.currentPassword = "Enter your current password";
    }

    if (form.newPassword.length < 8) {
      nextErrors.newPassword = "Password must contain at least 8 characters";
    }

    if (!/[A-Z]/.test(form.newPassword)) {
      nextErrors.newPassword = "Include at least one uppercase letter";
    } else if (!/[a-z]/.test(form.newPassword)) {
      nextErrors.newPassword = "Include at least one lowercase letter";
    } else if (!/\d/.test(form.newPassword)) {
      nextErrors.newPassword = "Include at least one number";
    } else if (!/[^A-Za-z0-9]/.test(form.newPassword)) {
      nextErrors.newPassword = "Include at least one special character";
    }

    if (form.currentPassword === form.newPassword) {
      nextErrors.newPassword = "New password must be different";
    }

    if (form.newPassword !== form.confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match";
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword = "Confirm your new password";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSuccess("");

    if (!validate()) return;

    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      setSuccess("Password updated successfully! (Demo only)");
      setForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setErrors({});
    }, 800);
  };

  const strengthLabel =
    strength <= 2 ? "Weak" : strength <= 4 ? "Good" : "Strong";

  return (
    <div className="change-password-page">

      <div className="cp-heading">
        <div>
          <span className="cp-eyebrow">ACCOUNT SECURITY</span>
          <h1>Change Password</h1>
          <p>Protect your Dream Destination account with a strong password.</p>
        </div>

        <Link to="/user/profile" className="cp-back-btn">
          ← Back to Profile
        </Link>
      </div>

      <div className="cp-content-grid">

        <section className="cp-form-card">
          <div className="cp-card-heading">
            <div className="cp-lock-icon">🔐</div>
            <div>
              <h2>Update Your Password</h2>
              <p>Choose a strong password that you don't use elsewhere.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>

            <PasswordField
              label="Current Password"
              name="currentPassword"
              value={form.currentPassword}
              visible={show.current}
              toggle={() => togglePassword("current")}
              onChange={updateField}
              error={errors.currentPassword}
              placeholder="Enter current password"
            />

            <PasswordField
              label="New Password"
              name="newPassword"
              value={form.newPassword}
              visible={show.new}
              toggle={() => togglePassword("new")}
              onChange={updateField}
              error={errors.newPassword}
              placeholder="Create a new password"
            />

            {form.newPassword && (
              <div className="cp-strength">
                <div className="cp-strength-top">
                  <span>Password Strength</span>
                  <strong>{strengthLabel}</strong>
                </div>

                <div className="cp-strength-bars">
                  {[1, 2, 3, 4, 5].map((item) => (
                    <span
                      key={item}
                      className={item <= strength ? "filled" : ""}
                    />
                  ))}
                </div>
              </div>
            )}

            <PasswordField
              label="Confirm New Password"
              name="confirmPassword"
              value={form.confirmPassword}
              visible={show.confirm}
              toggle={() => togglePassword("confirm")}
              onChange={updateField}
              error={errors.confirmPassword}
              placeholder="Re-enter your new password"
            />

            {success && (
              <div className="cp-success-message">
                ✓ {success}
              </div>
            )}

            <button type="submit" className="cp-submit-btn" disabled={loading}>
              {loading ? "Updating..." : "🔒 Update Password"}
            </button>
          </form>
        </section>

        <aside className="cp-tips-card">
          <div className="cp-tips-icon">✦</div>
          <h2>Create a Strong Password</h2>
          <p>For better account security, your password should contain:</p>

          <ul>
            <li className={form.newPassword.length >= 8 ? "valid" : ""}>
              ✓ At least 8 characters
            </li>
            <li className={/[A-Z]/.test(form.newPassword) ? "valid" : ""}>
              ✓ One uppercase letter (A-Z)
            </li>
            <li className={/[a-z]/.test(form.newPassword) ? "valid" : ""}>
              ✓ One lowercase letter (a-z)
            </li>
            <li className={/\d/.test(form.newPassword) ? "valid" : ""}>
              ✓ One number (0-9)
            </li>
            <li className={/[^A-Za-z0-9]/.test(form.newPassword) ? "valid" : ""}>
              ✓ One special character (!@#$)
            </li>
          </ul>

          <div className="cp-security-note">
            <span>🛡️</span>
            <div>
              <strong>Security Tip</strong>
              <p>Never share your password or reuse it on other websites.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function PasswordField({
  label,
  name,
  value,
  visible,
  toggle,
  onChange,
  error,
  placeholder,
}) {
  return (
    <div className="cp-field">
      <label htmlFor={name}>{label}</label>

      <div className="cp-input-wrap">
        <input
          id={name}
          type={visible ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete="off"
        />

        <button type="button" onClick={toggle} className="cp-eye-btn">
          {visible ? "Hide" : "Show"}
        </button>
      </div>

      {error && <small className="cp-error">{error}</small>}
    </div>
  );
}
