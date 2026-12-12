import { motion } from "framer-motion";
import Pill from "../../components/Pill/Pill";
import { screens } from "../../data/campus";
import "./Ending.css";

function Line({ from, className, children }) {
  return (
    <motion.span
      className={className}
      initial={{ x: from }}
      whileInView={{ x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 1, ease: "easeOut" }}
    >
      {children}
    </motion.span>
  );
}

function Ending() {
  return (
    <>
      <section className="ux-outcome">
        <p>
          The work started with one problem, finding the right study group. It went through three research
          goals, six competitors, three personas, an empathy map, a full user flow and a set of Crazy 8s.
        </p>
        <p>
          It ended with <strong>three low-fi wireframes</strong> and <strong>three final screens</strong>,
          where study groups have their own place on the home screen.
        </p>
      </section>

      <section className="ux-closing">
        <h2>
          <span>
            <Line from="30vw">From understanding</Line>
            <Line from="-20vw">people to</Line>
            <Line from="30vw" className="ux-closing-word">
              Des
              <img src={screens.home.src} alt="i" />
              gning
            </Line>
            <Line from="-20vw">experiences.</Line>
          </span>
        </h2>
        <div className="ux-closing-links">
          <Pill text="Back to all projects" to="/projects" arrow="left" />
          <Pill text="Explore more of my work" to="/gallery" arrow="right" color="dark" />
        </div>
      </section>
    </>
  );
}

export default Ending;
