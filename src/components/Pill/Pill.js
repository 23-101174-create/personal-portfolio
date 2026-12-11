import { Link } from "react-router-dom";
import Arrow from "../Arrow/Arrow";
import "./Pill.css";

function Pill({ text, href, to, type, arrow, color = "pink", className = "", onClick }) {
  const classes = `pill-btn pill-btn-${color} ${className}`;
  const inside = (
    <>
      <span className="pill-fill" aria-hidden="true" />
      <span className="pill-label">
        <span>{text}</span>
        <span aria-hidden="true">{text}</span>
      </span>
      {arrow && (
        <span className="pill-arrow" aria-hidden="true">
          <span>
            <Arrow dir={arrow} />
          </span>
          <span>
            <Arrow dir={arrow} />
          </span>
        </span>
      )}
    </>
  );

  if (to) {
    return (
      <Link to={to} onClick={onClick} className={classes}>
        {inside}
      </Link>
    );
  }
  const Tag = href ? "a" : "button";
  return (
    <Tag href={href} type={href ? undefined : type || "button"} onClick={onClick} className={classes}>
      {inside}
    </Tag>
  );
}

export default Pill;
