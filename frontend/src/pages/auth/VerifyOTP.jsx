
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import "./VerifyOTP.css";

export default function VerifyOTP() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const email = searchParams.get("email") || "";

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [resendMessage, setResendMessage] = useState("");

  const handleOtpChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;

    const updatedOtp = [...otp];
    updatedOtp[index] = value;
    setOtp(updatedOtp);
    setMessage("");

    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const handlePaste = (e) => {
    const pastedValue = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pastedValue) return;

    e.preventDefault();

    const updatedOtp = [...otp];

    pastedValue.split("").forEach((digit, index) => {
      updatedOtp[index] = digit;
    });

    setOtp(updatedOtp);
    setMessage("");
  };

  const handleVerify = (e) => {
    e.preventDefault();

    const enteredOtp = otp.join("");

    if (enteredOtp.length !== 6) {
      setMessage("Please enter all 6 digits of the OTP.");
      setMessageType("error");
      return;
    }

    setMessage(
      "OTP entered successfully! Backend OTP verification API will be connected next."
    );
    setMessageType("success");
  };

  const handleResend = () => {
    setOtp(["", "", "", "", "", ""]);
    setResendMessage(
      "Resend request validated. Actual OTP delivery will be enabled through the backend."
    );
    setMessage("");
    setMessageType("");
    document.getElementById("otp-0")?.focus();
  };

  return (
    <section className="verify-page">
      <div className="verify-background" />

      <div className="verify-container">
        <div className="verify-info">
          <Link to="/" className="verify-brand">
            <span className="verify-brand-icon">✦</span>
            Dream Destination
          </Link>

          <div className="verify-info-content">
            <span className="verify-eyebrow">EMAIL VERIFICATION</span>
            <h1>One small step<br />to your big journey.</h1>
            <p>
              Verify your email address to help protect your account
              and enjoy a more secure travel planning experience.
            </p>

            <div className="verify-benefits">
              <div><span>✓</span> Protect your account</div>
              <div><span>✓</span> Verify your email address</div>
              <div><span>✓</span> Continue exploring India</div>
            </div>
          </div>

          <p className="verify-info-footer">
            Discover India. Experience Your Dream.
          </p>
        </div>

        <div className="verify-form-panel">
          <div className="verify-icon-circle">✉</div>

          <div className="verify-form-heading">
            <span className="verify-small-label">SECURITY CHECK</span>
            <h2>Verify Your Email</h2>
            <p>
              Enter the 6-digit verification code sent to your
              registered email address.
            </p>
          </div>

          {email && (
            <div className="verify-email-display">
              <span>Verification email</span>
              <strong>{email}</strong>
            </div>
          )}

          <form className="verify-form" onSubmit={handleVerify}>
            <label className="verify-otp-label">Enter 6-Digit OTP</label>

            <div className="verify-otp-inputs" onPaste={handlePaste}>
              {otp.map((digit, index) => (
                <input
                  key={index}
                  id={`otp-${index}`}
                  type="text"
                  inputMode="numeric"
                  autoComplete={index === 0 ? "one-time-code" : "off"}
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(e.target.value, index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  aria-label={`OTP digit ${index + 1}`}
                  required
                />
              ))}
            </div>

            <p className="verify-expiry">
              For security, verification codes should be used promptly.
            </p>

            {message && (
              <div className={`verify-message ${messageType}`}>
                {message}
              </div>
            )}

            <button type="submit" className="verify-submit">
              Verify Email <span>→</span>
            </button>
          </form>

          <div className="verify-resend">
            <span>Didn't receive the code?</span>
            <button type="button" onClick={handleResend}>
              Resend OTP
            </button>
          </div>

          {resendMessage && (
            <div className="verify-resend-message">
              {resendMessage}
            </div>
          )}

          <div className="verify-back-link">
            <Link to="/login">← Back to Sign In</Link>
          </div>

          <p className="verify-security-note">
            Your verification details are kept secure.
          </p>
        </div>
      </div>
    </section>
  );
}
