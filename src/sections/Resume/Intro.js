import { motion } from "framer-motion";
import Pill from "../../components/Pill/Pill";
import resume from "../../data/resume";
import CvButton, { CvView } from "./CvButton";
import "./Intro.css";

const ease = [0.22, 1, 0.36, 1];
const lines = ["More about me,", "on paper."];

function Intro() {
  return (
    <header className="cv-intro">
      <h1 className="cv-intro-title" aria-label="More about me, on paper.">
        {lines.map((line, i) => (
          <span key={line} className="cv-intro-line" aria-hidden="true">
            <motion.span
              initial={{ y: "108%" }}
              animate={{ y: 0 }}
              transition={{ duration: 1, delay: 0.45 + i * 0.12, ease }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </h1>

      <div className="cv-intro-side">
        <motion.p
          className="cv-intro-sign"
          initial={{ clipPath: "inset(0 100% 0 0)" }}
          animate={{ clipPath: "inset(0 0% 0 0)" }}
          transition={{ duration: 1.1, delay: 0.9, ease: "easeInOut" }}
        >
          Rawda Ehab
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.05, ease }}
        >
          <p className="cv-intro-role">
            {resume.title} <span aria-hidden="true">/</span> {resume.place}
          </p>
          <p className="cv-intro-text">{resume.intro}</p>
          <div className="cv-intro-actions">
            <CvButton />
            <CvView />
            <Pill to="/contact" text="Contact me" color="dark" arrow="right" />
          </div>
        </motion.div>
      </div>
    </header>
  );
}

export default Intro;
