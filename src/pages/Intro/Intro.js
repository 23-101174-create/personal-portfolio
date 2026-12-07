import { motion } from "framer-motion";
import Button from "../../components/Button/Button";
import FlexCarousel from "../../components/FlexCarousel/FlexCarousel";
import projects from "../../data/projects";
import "./Intro.css";

function Intro({ onEnter }) {
  return (
    <motion.main
      className="intro"
      exit={{ opacity: 0, scale: 1.15, filter: "blur(16px)" }}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
    >
      <FlexCarousel items={projects} />

      <Button
        className="intro-enter"
        text="Enter portfolio →"
        onClick={onEnter}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 2.4 }}
      />
    </motion.main>
  );
}

export default Intro;
