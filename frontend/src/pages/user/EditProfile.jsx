
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./EditProfile.css";

export default function EditProfile() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: "Umesh",
    lastName: "Jatade",
    email: "umesh@example.com",
    phone: "9876543210",
    gender: "Male",
    dob: "2005-08-15",
    country: "India",
    state: "Maharashtra",
    city: "Jalna",
    pincode: "431203",
    address: "Jalna, Maharashtra, India",
  });

  const [photo, setPhoto] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.firstName.trim()) {
      newErrors.firstName = "First name is required";
    }

    if (!form.lastName.trim()) {
      newErrors.lastName = "Last name is required";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Enter a valid email address";
    }

    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      newErrors.phone = "Enter a valid 10-digit mobile number";
    }

    if (!form.city.trim()) {
      newErrors.city = "City is required";
    }

    if (!/^\d{6}$/.test(form.pincode)) {
      newErrors.pincode = "Enter a valid 6-digit PIN code";
    }

    if (!form.address.trim()) {
      newErrors.address = "Address is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Image size must be below 2 MB.");
      return;
    }

    setPhoto(URL.createObjectURL(file));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setSaving(true);

    setTimeout(() => {
      setSaving(false);
      alert("Profile updated successfully! (Demo only)");
      navigate("/user/profile");
    }, 700);
  };

  const initials =
    `${form.firstName[0] || ""}${form.lastName[0] || ""}`.toUpperCase();

  return (
    <div className="edit-profile-page">

      <div className="edit-profile-heading">
        <div>
          <span className="edit-profile-eyebrow">ACCOUNT MANAGEMENT</span>
          <h1>Edit Profile</h1>
          <p>Update your personal information and contact details.</p>
        </div>

        <Link to="/user/profile" className="edit-back-btn">
          ← Back to Profile
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="edit-profile-form">

        <section className="edit-photo-card">
          <div className="edit-photo-preview">
            {photo ? (
              <img src={photo} alt="Profile preview" />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          <div className="edit-photo-info">
            <h3>Profile Photo</h3>
            <p>Upload a professional photo for your travel account.</p>
            <label className="upload-photo-btn">
              <input
                type="file"
                accept="image/*"
                onChange={handlePhoto}
              />
              Upload New Photo
            </label>
            <small>JPG, PNG or WEBP · Maximum 2 MB</small>
          </div>
        </section>

        <section className="edit-form-card">
          <div className="edit-section-heading">
            <div className="edit-section-icon">♙</div>
            <div>
              <h2>Personal Information</h2>
              <p>Your basic account information.</p>
            </div>
          </div>

          <div className="edit-form-grid">
            <FormField label="First Name" name="firstName" value={form.firstName} onChange={handleChange} error={errors.firstName} required />
            <FormField label="Last Name" name="lastName" value={form.lastName} onChange={handleChange} error={errors.lastName} required />
            <FormField label="Email Address" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} required />
            <FormField label="Mobile Number" name="phone" value={form.phone} onChange={handleChange} error={errors.phone} required />

            <div className="edit-field">
              <label>Gender</label>
              <select name="gender" value={form.gender} onChange={handleChange}>
                <option value="">Select Gender</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
                <option>Prefer not to say</option>
              </select>
            </div>

            <FormField label="Date of Birth" name="dob" type="date" value={form.dob} onChange={handleChange} />
          </div>
        </section>

        <section className="edit-form-card">
          <div className="edit-section-heading">
            <div className="edit-section-icon">⌖</div>
            <div>
              <h2>Address Information</h2>
              <p>Where should we contact you?</p>
            </div>
          </div>

          <div className="edit-form-grid">
            <FormField label="Country" name="country" value={form.country} onChange={handleChange} />
            <FormField label="State" name="state" value={form.state} onChange={handleChange} />
            <FormField label="City" name="city" value={form.city} onChange={handleChange} error={errors.city} required />
            <FormField label="PIN Code" name="pincode" value={form.pincode} onChange={handleChange} error={errors.pincode} required />

            <div className="edit-field edit-full-width">
              <label>Full Address <span>*</span></label>
              <textarea
                name="address"
                rows="4"
                value={form.address}
                onChange={handleChange}
                placeholder="Enter your complete address"
              />
              {errors.address && <small className="edit-error">{errors.address}</small>}
            </div>
          </div>
        </section>

        <div className="edit-form-footer">
          <p>🔒 Your personal information is kept private and secure.</p>

          <div className="edit-form-actions">
            <Link to="/user/profile" className="edit-cancel-btn">
              Cancel
            </Link>

            <button type="submit" className="edit-save-btn" disabled={saving}>
              {saving ? "Saving..." : "✓ Save Changes"}
            </button>
          </div>
        </div>

      </form>
    </div>
  );
}

function FormField({
  label,
  name,
  value,
  onChange,
  type = "text",
  error,
  required = false,
}) {
  return (
    <div className="edit-field">
      <label htmlFor={name}>
        {label} {required && <span>*</span>}
      </label>

      <input
        id={name}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
      />

      {error && <small className="edit-error">{error}</small>}
    </div>
  );
}
