
import "./Toast.css";

const toastIcons = {
  success: "✓",
  error: "✕",
  warning: "!",
  info: "i",
};

export default function Toast({ message, type = "success", onClose }) {
  return (
    <div className={`toast toast-${type}`} role="status">
      <span className="toast-icon">
        {toastIcons[type] || "i"}
      </span>

      <p>{message}</p>

      <button
        type="button"
        className="toast-close"
        onClick={onClose}
        aria-label="Close notification"
      >
        ×
      </button>
    </div>
  );
}
