
import "./PageHeader.css";

export default function PageHeader({
  eyebrow,
  title,
  description,
  backgroundImage,
  children,
}) {
  return (
    <section
      className="page-header"
      style={
        backgroundImage
          ? { "--page-header-image": `url("${backgroundImage}")` }
          : {}
      }
    >
      <div className="page-header-overlay">
        <div className="page-header-content">

          {eyebrow && (
            <span className="page-header-eyebrow">{eyebrow}</span>
          )}

          <h1>{title}</h1>

          {description && (
            <p>{description}</p>
          )}

          {children && (
            <div className="page-header-extra">
              {children}
            </div>
          )}

        </div>
      </div>
    </section>
  );
}
