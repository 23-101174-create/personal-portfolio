import { motion } from "framer-motion";
import "./Button.css";

const stars = [
  { left: "8%", top: "-30%", delay: "0s" },
  { left: "30%", top: "125%", delay: "0.6s" },
  { left: "55%", top: "-40%", delay: "1.1s" },
  { left: "78%", top: "130%", delay: "0.3s" },
  { left: "96%", top: "-20%", delay: "0.9s" },
  { left: "-6%", top: "90%", delay: "1.4s" },
];

function Button({ text, href, onClick, className = "", ...rest }) {
  const Tag = href ? "a" : "button";

  const onMove = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - box.top}px`);
  };

  return (
    <motion.div className={className} {...rest}>
      <Tag
        href={href}
        onClick={onClick}
        className="btn"
        onPointerMove={onMove}
      >
        {stars.map((star, i) => (
          <span
            key={i}
            className="btn-star"
            style={{ left: star.left, top: star.top, animationDelay: star.delay }}
          />
        ))}
        <span className="btn-text">{text}</span>
      </Tag>
    </motion.div>
  );
}

export default Button;
