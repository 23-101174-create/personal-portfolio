import { motion } from "framer-motion";
import Space from "../../components/Space/Space";
import projects from "../../data/projects";
import "./Intro.css";

function Intro({ onEnter }) {
  return (
    <motion.main
      className="intro"
      exit={{ opacity: 0, scale: 1.15, filter: "blur(16px)" }}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
    >
      <Space projects={projects} onEnd={onEnter} />
    </motion.main>
  );
}

export default Intro;
