import { motion } from "framer-motion";

function Signature({ delay = 0 }) {
  return (
    <motion.span
      className="signature"
      initial={{ clipPath: "inset(-20% 100% -20% 0%)" }}
      animate={{ clipPath: "inset(-20% 0% -20% 0%)" }}
      transition={{ duration: 1.3, delay, ease: [0.45, 0.05, 0.55, 0.95] }}
    >
      <svg viewBox="0 0 560 110" role="img" aria-label="With love, Rawda.">
        <motion.text
          x="6"
          y="78"
          initial={{ strokeDashoffset: 900, fillOpacity: 0 }}
          animate={{ strokeDashoffset: 0, fillOpacity: 1 }}
          transition={{
            strokeDashoffset: { duration: 1.5, delay, ease: "easeInOut" },
            fillOpacity: { duration: 0.5, delay: delay + 1.1 },
          }}
        >
          With love, Rawda.
        </motion.text>
        <motion.path
          d="M300 96 C 360 84, 430 104, 520 88"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.5, delay: delay + 1.3 }}
        />
      </svg>
    </motion.span>
  );
}

export default Signature;
