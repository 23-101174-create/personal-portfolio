import { motion } from "framer-motion";
import "./ChapterTitle.css";

const spread = (i, step, range) => ((i * step) % range) - Math.floor(range / 2);

function ChapterTitle({ number, text }) {
  return (
    <motion.h2
      className="chapter-title"
      aria-label={text}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.6 }}
    >
      <motion.span
        className="chapter-title-num"
        aria-hidden="true"
        variants={{ hidden: { clipPath: "inset(0 100% 0 0)" }, shown: { clipPath: "inset(0 0% 0 0)" } }}
        transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
      >
        {number}
      </motion.span>
      <span className="chapter-title-text" aria-hidden="true">
        {text.split("").map((letter, i) => (
          <motion.span
            key={i}
            variants={{
              hidden: {
                x: spread(i, 37, 11) * 12,
                y: spread(i, 53, 9) * 16,
                rotate: spread(i, 29, 7) * 12,
                opacity: 0,
              },
              shown: { x: 0, y: 0, rotate: 0, opacity: 1 },
            }}
            transition={{ type: "spring", stiffness: 160, damping: 14, delay: 0.15 + i * 0.03 }}
          >
            {letter === " " ? " " : letter}
          </motion.span>
        ))}
      </span>
    </motion.h2>
  );
}

export default ChapterTitle;
