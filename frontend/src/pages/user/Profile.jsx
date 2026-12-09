
import { Link } from "react-router-dom";
import "./Profile.css";

const user = {
  firstName: "Umesh",
  lastName: "Jatade",
  email: "umesh@example.com",
  phone: "+91 9876543210",
  gender: "Male",
  dob: "15 August 2005",
  country: "India",
  state: "Maharashtra",
  city: "Jalna",
  pincode: "431203",
  address: "Jalna, Maharashtra, India",
  joined: "December 2026",
};

function Detail({ label, value }) {
  return (
    <div className="profile-detail">
      <span className="profile-detail-label">{label}</span>
      <strong className="profile-detail-value">{value || "Not provided"}</strong>
    </div>
  );
}

export default function Profile() {
  const fullName = `${user.firstName} ${user.lastName}`;
  const initials = `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`;

  return (
    <div className="profile-page">
      <div className="profile-page-header">
        <div>
          <span className="profile-eyebrow">MY ACCOUNT</span>
          <h1>My Profile</h1>
          <p>Manage your personal information and account details.</p>
        </div>

        <Link to="/user/dashboard" className="profile-back-link">
          ← Back to Dashboard
        </Link>
      </div>

      <section className="profile-cover-card">
        <div className="profile-cover-background">
          <div className="profile-cover-pattern" />
        </div>

        <div className="profile-main-info">
          <div className="profile-avatar">{initials}</div>

          <div className="profile-user-details">
            <div className="profile-name-row">
              <h2>{fullName}</h2>
              <span className="profile-member-badge">✦ Member</span>
            </div>

            <p>{user.email}</p>

            <span className="profile-joined">
              Member since {user.joined}
            </span>
          </div>

          <Link to="/user/edit-profile" className="profile-edit-button">
            ✎ Edit Profile
          </Link>
        </div>
      </section>

      <section className="profile-completion-card">
        <div className="profile-completion-top">
          <div>
            <span className="profile-section-eyebrow">
              PROFILE COMPLETION
            </span>
            <h3>Complete your profile</h3>
            <p>
              Add your details to enjoy a smoother travel booking experience.
            </p>
          </div>

          <div className="profile-completion-percentage">85%</div>
        </div>

        <div className="profile-progress-track">
          <div className="profile-progress-fill" style={{ width: "85%" }} />
        </div>

        <div className="profile-completion-bottom">
          <span>85% completed</span>
          <Link to="/user/edit-profile">Complete Profile →</Link>
        </div>
      </section>

      <div className="profile-information-grid">
        <section className="profile-information-card">
          <div className="profile-card-heading">
            <div className="profile-card-icon">👤</div>
            <div>
              <h3>Personal Information</h3>
              <p>Your basic personal details</p>
            </div>
          </div>

          <div className="profile-details-grid">
            <Detail label="First Name" value={user.firstName} />
            <Detail label="Last Name" value={user.lastName} />
            <Detail label="Email Address" value={user.email} />
            <Detail label="Phone Number" value={user.phone} />
            <Detail label="Gender" value={user.gender} />
            <Detail label="Date of Birth" value={user.dob} />
          </div>

          <Link to="/user/edit-profile" className="profile-card-edit-link">
            Edit Personal Information →
          </Link>
        </section>

        <section className="profile-information-card">
          <div className="profile-card-heading">
            <div className="profile-card-icon">📍</div>
            <div>
              <h3>Address Information</h3>
              <p>Your location and address details</p>
            </div>
          </div>

          <div className="profile-details-grid">
            <Detail label="Country" value={user.country} />
            <Detail label="State" value={user.state} />
            <Detail label="City" value={user.city} />
            <Detail label="PIN Code" value={user.pincode} />
            <div className="profile-detail profile-full-width">
              <Detail label="Full Address" value={user.address} />
            </div>
          </div>

          <Link to="/user/edit-profile" className="profile-card-edit-link">
            Edit Address →
          </Link>
        </section>
      </div>

      <section className="profile-security-card">
        <div className="profile-card-heading">
          <div className="profile-card-icon">🔐</div>
          <div>
            <h3>Account Security</h3>
            <p>Manage your password and account settings</p>
          </div>
        </div>

        <div className="profile-security-options">
          <div className="profile-security-item">
            <div className="profile-security-item-icon">🔑</div>
            <div className="profile-security-item-content">
              <h4>Password</h4>
              <p>Keep your account secure with a strong password.</p>
            </div>
            <Link to="/user/change-password">
              Change Password →
            </Link>
          </div>

          <div className="profile-security-item">
            <div className="profile-security-item-icon">⚙️</div>
            <div className="profile-security-item-content">
              <h4>Account Settings</h4>
              <p>Manage your account preferences and settings.</p>
            </div>
            <Link to="/user/settings">
              Manage Settings →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
