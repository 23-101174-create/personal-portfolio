import "./Pill.css";

function Pill({ text, href, type, color = "pink", className = "", onClick }) {
  const Tag = href ? "a" : "button";
  return (
    <Tag
      href={href}
      type={href ? undefined : type || "button"}
      onClick={onClick}
      className={`pill-btn pill-btn-${color} ${className}`}
    >
      <span>{text}</span>
    </Tag>
  );
}

export default Pill;
