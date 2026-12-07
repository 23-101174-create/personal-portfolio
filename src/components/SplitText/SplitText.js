import { motion } from "framer-motion";
import "./SplitText.css";

function SplitText({ text, className = "", delay = 0, stagger = 0.06 }) {
  return (
    <span className={`split-text ${className}`}>
      {text.split("").map((char, i) => (
        <span key={i} className="split-mask">
          <motion.span
            className="split-char"
            initial={{ y: "110%", rotate: 14, opacity: 0 }}
            animate={{ y: 0, rotate: 0, opacity: 1 }}
            whileHover={{ y: -12, transition: { duration: 0.25 } }}
            transition={{ duration: 0.9, delay: delay + i * stagger, ease: [0.22, 1, 0.36, 1] }}
          >
            {char}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export default SplitText;
