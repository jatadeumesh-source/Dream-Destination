
import "./Loader.css";

export default function Loader({
  text = "Loading your experience...",
  fullScreen = false,
}) {
  return (
    <div className={`loader-wrapper ${fullScreen ? "loader-fullscreen" : ""}`}>
      <div className="loader-content">
        <div className="loader-spinner">
          <span></span>
          <span></span>
          <span></span>
        </div>

        <p>{text}</p>
      </div>
    </div>
  );
}
