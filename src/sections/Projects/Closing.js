import { motion } from "framer-motion";
import Pill from "../../components/Pill/Pill";
import Shape from "../../components/Shape/Shape";
import "./Closing.css";

const ease = [0.22, 1, 0.36, 1];
const lines = [
  { text: "More ideas.", color: "pink" },
  { text: "More experiments.", color: "blue" },
  { text: "More to come.", color: "lavender" },
];

function Closing() {
  return (
    <section className="closing">
      <motion.h2
        className="closing-title"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.5 }}
        transition={{ staggerChildren: 0.22 }}
      >
        {lines.map((line, i) => (
          <span key={line.text} className={`closing-line closing-${line.color}`}>
            <motion.span
              className="closing-bar"
              variants={{ hidden: { scaleX: 0 }, shown: { scaleX: 1 } }}
              transition={{ duration: 0.7, ease }}
              style={{ originX: i % 2 ? 1 : 0 }}
            />
            <motion.span
              className="closing-text"
              variants={{ hidden: { opacity: 0, y: 30 }, shown: { opacity: 1, y: 0 } }}
              transition={{ duration: 0.6, delay: 0.35, ease }}
            >
              {line.text}
            </motion.span>
          </span>
        ))}
      </motion.h2>

      <motion.div
        className="closing-cta"
        initial={{ y: 40, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.6, ease }}
      >
        <p>Got an idea that needs a designer who also codes?</p>
        <Pill text="Let's talk about it" to="/contact" arrow="up-right" color="cream" />
        <div className="closing-flower" aria-hidden="true">
          <Shape kind="flower" color="var(--milkshake)" />
        </div>
      </motion.div>
    </section>
  );
}

export default Closing;
