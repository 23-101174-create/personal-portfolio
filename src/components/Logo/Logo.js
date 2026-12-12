import { motion } from "framer-motion";
import logo from "../../data/logo";
import "./Logo.css";

const ease = [0.22, 1, 0.36, 1];
const letters = logo.parts.slice(0, -1);
const top = 84;

function Logo({ className = "", reveal = false, delay = 0 }) {
  return (
    <svg
      className={`logo ${className}`}
      viewBox={`0 ${top} ${logo.width} ${logo.height - top}`}
      role="img"
      aria-label="Rawda"
    >
      {letters.map((part, i) => {
        if (!reveal) return <path key={i} d={part} />;
        return (
          <motion.path
            key={i}
            d={part}
            initial={{ y: logo.height }}
            animate={{ y: 0 }}
            transition={{ duration: 1.1, ease, delay: delay + i * 0.08 }}
          />
        );
      })}
    </svg>
  );
}

export default Logo;
