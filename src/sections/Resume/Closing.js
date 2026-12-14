import { motion } from "framer-motion";
import Pill from "../../components/Pill/Pill";
import resume from "../../data/resume";
import CvButton from "./CvButton";
import "./Closing.css";

const ease = [0.22, 1, 0.36, 1];
const lines = ["Let's turn ideas", "into something real."];

function Closing() {
  return (
    <motion.section
      className="cv-close"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.5 }}
    >
      <h2 className="cv-close-title" aria-label="Let's turn ideas into something real.">
        {lines.map((line, i) => (
          <span key={line} className="cv-close-line" aria-hidden="true">
            <motion.span
              variants={{ hidden: { y: "108%" }, shown: { y: 0 } }}
              transition={{ duration: 0.9, delay: i * 0.1, ease }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </h2>
      <motion.div
        className="cv-close-actions"
        variants={{ hidden: { opacity: 0, y: 20 }, shown: { opacity: 1, y: 0 } }}
        transition={{ duration: 0.8, delay: 0.3, ease }}
      >
        <Pill to="/contact" text="Contact me" color="pink" arrow="right" />
        <Pill to="/projects" text="Explore my work" color="dark" arrow="right" />
        {resume.cv && <CvButton />}
      </motion.div>
    </motion.section>
  );
}

export default Closing;
