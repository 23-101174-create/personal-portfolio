import { motion } from "framer-motion";
import logo from "../../data/logo";
import "./Logo.css";

const ease = [0.22, 1, 0.36, 1];

function Logo({ className = "", reveal = false, delay = 0 }) {
  const last = logo.parts.length - 1;

  return (
    <svg
      className={`logo ${className}`}
      viewBox={`0 0 ${logo.width} ${logo.height}`}
      role="img"
      aria-label="Rawda"
    >
      {logo.parts.map((part, i) => {
        if (!reveal) return <path key={i} d={part} />;
        if (i === last) {
          return (
            <motion.path
              key={i}
              d={part}
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", bounce: 0.55, duration: 1, delay: delay + 0.75 }}
            />
          );
        }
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
