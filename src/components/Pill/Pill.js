import { Link } from "react-router-dom";
import "./Pill.css";

function Pill({ text, href, to, type, color = "pink", className = "", onClick }) {
  const classes = `pill-btn pill-btn-${color} ${className}`;
  if (to) {
    return (
      <Link to={to} onClick={onClick} className={classes}>
        <span>{text}</span>
      </Link>
    );
  }
  const Tag = href ? "a" : "button";
  return (
    <Tag href={href} type={href ? undefined : type || "button"} onClick={onClick} className={classes}>
      <span>{text}</span>
    </Tag>
  );
}

export default Pill;
