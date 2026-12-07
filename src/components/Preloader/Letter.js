import { motion } from "framer-motion";
import { easeInOut } from "./animation";

function Letter({ char, delay }) {
  return (
    <span className="letter-mask">
      <motion.span
        className="letter"
        initial={{ y: "110%" }}
        animate={{ y: 0 }}
        transition={{ duration: 0.8, delay, ease: easeInOut }}
      >
        {char}
      </motion.span>
    </span>
  );
}

export default Letter;
