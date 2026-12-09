
import { useState } from "react";
import { Link } from "react-router-dom";
import "./AccountSettings.css";

export default function AccountSettings() {
  const [settings, setSettings] = useState({
    language: "English",
    currency: "INR",
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    promotionalEmails: false,
    profileVisibility: "Private",
    twoFactor: false,
    loginAlerts: true,
  });

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [saved, setSaved] = useState(false);

  const updateSetting = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleSave = () => {
    localStorage.setItem(
      "dreamDestinationAccountSettings",
      JSON.stringify(settings)
    );
    setSaved(true);
  };

  const handleDownloadData = () => {
    const data = {
      accountSettings: settings,
      downloadedAt: new Date().toISOString(),
      note: "Demo account data export",
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "dream-destination-account-data.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const Toggle = ({ label, description, checked, onChange }) => (
    <div className="settings-toggle-row">
      <div className="settings-toggle-info">
        <strong>{label}</strong>
        <p>{description}</p>
      </div>
      <button
        type="button"
        className={`settings-switch ${checked ? "active" : ""}`}
        onClick={() => onChange(!checked)}
        aria-label={`Toggle ${label}`}
        aria-pressed={checked}
      >
        <span />
      </button>
    </div>
  );

  return (
    <div className="account-settings-page">
      <div className="account-settings-hero">
        <div>
          <span className="settings-eyebrow">MY ACCOUNT</span>
          <h1>Account Settings</h1>
          <p>Manage your preferences, privacy and account security.</p>
        </div>
        <div className="settings-hero-icon">⚙</div>
      </div>

      <div className="settings-breadcrumb">
        <Link to="/user/dashboard">Dashboard</Link>
        <span>/</span>
        <span>Account Settings</span>
      </div>

      {saved && (
        <div className="settings-success">
          ✓ Your settings have been saved in this browser.
        </div>
      )}

      <div className="settings-layout">
        <main className="settings-main">
          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-heading-icon">🌐</div>
              <div>
                <h2>General Preferences</h2>
                <p>Customize your website experience.</p>
              </div>
            </div>

            <div className="settings-form-grid">
              <div className="settings-field">
                <label>Language</label>
                <select
                  value={settings.language}
                  onChange={(e) => updateSetting("language", e.target.value)}
                >
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Marathi</option>
                </select>
              </div>

              <div className="settings-field">
                <label>Preferred Currency</label>
                <select
                  value={settings.currency}
                  onChange={(e) => updateSetting("currency", e.target.value)}
                >
                  <option value="INR">INR – Indian Rupee (₹)</option>
                  <option value="USD">USD – US Dollar ($)</option>
                  <option value="EUR">EUR – Euro (€)</option>
                  <option value="GBP">GBP – British Pound (£)</option>
                </select>
              </div>
            </div>
          </section>

          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-heading-icon">🔔</div>
              <div>
                <h2>Notification Preferences</h2>
                <p>Choose how you want to receive updates.</p>
              </div>
            </div>

            <Toggle
              label="Email Notifications"
              description="Receive booking confirmations and important travel updates."
              checked={settings.emailNotifications}
              onChange={(v) => updateSetting("emailNotifications", v)}
            />
            <Toggle
              label="SMS Notifications"
              description="Receive booking alerts and reminders on your mobile."
              checked={settings.smsNotifications}
              onChange={(v) => updateSetting("smsNotifications", v)}
            />
            <Toggle
              label="Push Notifications"
              description="Get notifications in your browser or device."
              checked={settings.pushNotifications}
              onChange={(v) => updateSetting("pushNotifications", v)}
            />
            <Toggle
              label="Promotional Emails"
              description="Receive special offers, discounts and travel inspiration."
              checked={settings.promotionalEmails}
              onChange={(v) => updateSetting("promotionalEmails", v)}
            />
          </section>

          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-heading-icon">🛡️</div>
              <div>
                <h2>Privacy & Security</h2>
                <p>Control your account privacy and security preferences.</p>
              </div>
            </div>

            <div className="settings-field settings-privacy-field">
              <label>Profile Visibility</label>
              <select
                value={settings.profileVisibility}
                onChange={(e) =>
                  updateSetting("profileVisibility", e.target.value)
                }
              >
                <option>Private</option>
                <option>Public</option>
                <option>Friends Only</option>
              </select>
              <small>Choose who can see your travel profile.</small>
            </div>

            <Toggle
              label="Two-Factor Authentication"
              description="Add an extra verification step when signing in."
              checked={settings.twoFactor}
              onChange={(v) => updateSetting("twoFactor", v)}
            />

            <Toggle
              label="Login Alerts"
              description="Get notified about new sign-ins to your account."
              checked={settings.loginAlerts}
              onChange={(v) => updateSetting("loginAlerts", v)}
            />

            <div className="settings-action-row">
              <div>
                <strong>Password & Login</strong>
                <p>Keep your password secure and updated.</p>
              </div>
              <Link to="/user/change-password" className="settings-outline-btn">
                Change Password →
              </Link>
            </div>
          </section>

          <section className="settings-card">
            <div className="settings-card-heading">
              <div className="settings-heading-icon">📦</div>
              <div>
                <h2>Your Data</h2>
                <p>Manage a copy of your account preferences.</p>
              </div>
            </div>

            <div className="settings-action-row">
              <div>
                <strong>Download Account Data</strong>
                <p>Download the settings currently stored on this page.</p>
              </div>
              <button
                className="settings-outline-btn"
                onClick={handleDownloadData}
              >
                ↓ Download
              </button>
            </div>
          </section>

          <section className="settings-card settings-danger-card">
            <div className="settings-card-heading">
              <div className="settings-heading-icon danger-icon">⚠</div>
              <div>
                <h2>Account Management</h2>
                <p>Manage your account status.</p>
              </div>
            </div>

            <div className="settings-action-row">
              <div>
                <strong>Deactivate Account</strong>
                <p>Temporarily disable access to your account.</p>
              </div>
              <button
                className="settings-warning-btn"
                onClick={() => setShowDeactivateModal(true)}
              >
                Deactivate
              </button>
            </div>

            <div className="settings-action-row">
              <div>
                <strong>Delete Account</strong>
                <p>Permanently request deletion of your account.</p>
              </div>
              <button
                className="settings-danger-btn"
                onClick={() => setShowDeleteModal(true)}
              >
                Delete Account
              </button>
            </div>
          </section>

          <div className="settings-save-area">
            <Link to="/user/dashboard" className="settings-cancel-btn">
              Cancel
            </Link>
            <button className="settings-save-btn" onClick={handleSave}>
              Save Settings →
            </button>
          </div>
        </main>

        <aside className="settings-side-card">
          <div className="settings-side-icon">✦</div>
          <h3>Your account, your way.</h3>
          <p>
            Keep your travel preferences updated for a smoother Dream
            Destination experience.
          </p>
          <Link to="/user/profile">View My Profile →</Link>
          <div className="settings-side-divider" />
          <span>NEED HELP?</span>
          <p>Our support team is here to help you.</p>
          <Link to="/contact-us">Contact Support →</Link>
        </aside>
      </div>

      {showDeactivateModal && (
        <div className="settings-modal-backdrop">
          <div className="settings-modal">
            <div className="settings-modal-icon">⚠️</div>
            <h2>Deactivate Account?</h2>
            <p>
              This is a demo confirmation. No account will actually be
              deactivated.
            </p>
            <div className="settings-modal-actions">
              <button onClick={() => setShowDeactivateModal(false)}>
                Go Back
              </button>
              <button
                className="settings-danger-btn"
                onClick={() => setShowDeactivateModal(false)}
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="settings-modal-backdrop">
          <div className="settings-modal">
            <div className="settings-modal-icon">🗑️</div>
            <h2>Delete Account?</h2>
            <p>
              Account deletion is not connected to the backend yet. No data
              will be deleted.
            </p>
            <div className="settings-modal-actions">
              <button onClick={() => setShowDeleteModal(false)}>
                Cancel
              </button>
              <button
                className="settings-danger-btn"
                onClick={() => setShowDeleteModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
