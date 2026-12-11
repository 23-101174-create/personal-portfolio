import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import "./Ending.css";

const ease = [0.22, 1, 0.36, 1];

function Ending() {
  return (
    <section className="cab-end">
      <motion.h2
        className="cab-end-title"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.5 }}
        transition={{ staggerChildren: 0.12 }}
      >
        {["Curiosity", "doesn't fit"].map((word) => (
          <span key={word} className="cab-end-line">
            <motion.span
              variants={{ hidden: { y: "105%" }, shown: { y: 0 } }}
              transition={{ duration: 0.9, ease }}
            >
              {word}
            </motion.span>
          </span>
        ))}
        <span className="cab-end-line">
          <motion.span
            variants={{ hidden: { y: "105%" }, shown: { y: 0 } }}
            transition={{ duration: 0.9, ease }}
          >
            into{" "}
            <span className="cab-end-folder">
              <motion.span
                className="cab-end-tab"
                variants={{ hidden: { scaleY: 0 }, shown: { scaleY: 1 } }}
                transition={{ duration: 0.4, delay: 0.9, ease }}
              />
              <motion.span
                className="cab-end-back"
                variants={{ hidden: { scaleX: 0 }, shown: { scaleX: 1 } }}
                transition={{ duration: 0.7, delay: 0.5, ease }}
              />
              <span className="cab-end-word">one folder.</span>
            </span>
          </motion.span>
        </span>
      </motion.h2>

      <motion.div
        className="cab-end-cta"
        initial={{ clipPath: "inset(0 72% 0 0 round 16px)", opacity: 0 }}
        whileInView={{ clipPath: "inset(0 0% 0 0 round 16px)", opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, delay: 0.4, ease }}
      >
        <Link to="/projects" className="folder-btn">
          <span className="folder-btn-tab" aria-hidden="true" />
          <span className="folder-btn-fill" aria-hidden="true" />
          <span className="folder-btn-roll">
            <span>Explore all projects</span>
            <span aria-hidden="true">Explore all projects</span>
          </span>
          <span className="folder-btn-arrow" aria-hidden="true">
            <span>→</span>
            <span>→</span>
          </span>
        </Link>
      </motion.div>
    </section>
  );
}

export default Ending;
