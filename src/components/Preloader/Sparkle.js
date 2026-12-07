import { motion } from "framer-motion";

const star = "M50 0 C54 36 64 46 100 50 C64 54 54 64 50 100 C46 64 36 54 0 50 C36 46 46 36 50 0 Z";

function Sparkle() {
  return (
    <motion.svg
      className="sparkle"
      viewBox="0 0 100 100"
      initial={{ scale: 0, rotate: -180 }}
      animate={{ scale: [0, 1.3, 1], rotate: 0 }}
      transition={{ duration: 0.8, delay: 2.4, ease: "backOut" }}
    >
      <motion.path
        d={star}
        animate={{ scale: [1, 0.7, 1], opacity: [1, 0.6, 1] }}
        transition={{ duration: 1.6, delay: 3.2, repeat: Infinity }}
      />
    </motion.svg>
  );
}

export default Sparkle;
