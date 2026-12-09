
import "./WhatsAppButton.css";

export default function WhatsAppButton({
  phoneNumber = "",
  message = "Hello! I want to plan my dream trip with Dream Destination.",
}) {
  const cleanNumber = phoneNumber.replace(/\D/g, "");

  const whatsappURL = cleanNumber
    ? `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`
    : "/contact-us";

  return (
    <a
      href={whatsappURL}
      target={cleanNumber ? "_blank" : undefined}
      rel={cleanNumber ? "noopener noreferrer" : undefined}
      className="whatsapp-floating-btn"
      aria-label="Contact Dream Destination"
      title="Chat with us"
    >
      <span className="whatsapp-icon">☏</span>
      <span className="whatsapp-label">Chat with us</span>
    </a>
  );
}
