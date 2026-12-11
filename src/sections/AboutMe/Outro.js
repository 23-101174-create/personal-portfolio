import { motion } from "framer-motion";
import Pill from "../../components/Pill/Pill";
import Shape from "../../components/Shape/Shape";
import "./Outro.css";

const lines = ["Let's see", "what I create."];

function Outro() {
  return (
    <section className="outro">
      <motion.div
        className="outro-burst"
        initial={{ scale: 0, rotate: -90 }}
        whileInView={{ scale: 1, rotate: 0 }}
        viewport={{ once: true }}
        transition={{ type: "spring", bounce: 0.4, duration: 1.2 }}
        aria-hidden="true"
      >
        <Shape kind="burst" color="transparent" stroke="var(--cream)" />
      </motion.div>

      <motion.h2
        className="outro-title"
        aria-label="Enough about me. Let's see what I create."
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.5 }}
      >
        <motion.span
          className="outro-small"
          aria-hidden="true"
          variants={{ hidden: { clipPath: "inset(0 100% 0 0)" }, shown: { clipPath: "inset(0 0% 0 0)" } }}
          transition={{ duration: 0.9, ease: "easeInOut" }}
        >
          Enough about me.
        </motion.span>
        {lines.map((line, i) => (
          <span key={line} className="outro-line" aria-hidden="true">
            {line.split("").map((letter, j) => (
              <motion.span
                key={j}
                variants={{ hidden: { rotateX: -90, opacity: 0 }, shown: { rotateX: 0, opacity: 1 } }}
                transition={{ duration: 0.7, delay: 0.3 + i * 0.25 + j * 0.03, ease: [0.22, 1, 0.36, 1] }}
              >
                {letter === " " ? " " : letter}
              </motion.span>
            ))}
          </span>
        ))}
      </motion.h2>

      <motion.div
        className="outro-links"
        initial={{ y: 40, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <Pill text="Explore my work" to="/#work" arrow="right" color="pink" />
        <Pill text="Let's connect" to="/contact" arrow="up-right" color="cream" />
      </motion.div>
    </section>
  );
}

export default Outro;
