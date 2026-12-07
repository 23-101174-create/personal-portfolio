import { useEffect } from "react";
import { motion } from "framer-motion";
import Letter from "./Letter";
import Ring from "./Ring";
import Sparkle from "./Sparkle";
import { easeInOut, loadingTime } from "./animation";
import "./Preloader.css";

function Preloader({ onFinish }) {
  useEffect(() => {
    const timer = setTimeout(onFinish, loadingTime);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <motion.div
      className="preloader"
      exit={{ opacity: 1 }}
      transition={{ duration: 1.4 }}
    >
      <motion.div
        className="curtain curtain-pink"
        exit={{ y: "-100%" }}
        transition={{ duration: 0.9, delay: 0.35, ease: easeInOut }}
      />

      <motion.div
        className="curtain curtain-dark"
        exit={{ y: "-100%" }}
        transition={{ duration: 0.9, ease: easeInOut }}
      >
        <motion.div
          className="logo"
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          exit={{ scale: 0.85, opacity: 0, transition: { duration: 0.5 } }}
        >
          <Ring />

          <div className="logo-top">
            {"Rawda".split("").map((char, i) => (
              <Letter key={i} char={char} delay={0.2 + i * 0.07} />
            ))}
          </div>

          <div className="logo-bottom">
            <motion.span
              className="logo-e"
              initial={{ opacity: 0, scale: 2.4, rotate: -35, y: -60 }}
              animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
              transition={{ duration: 0.9, delay: 0.95, type: "spring", bounce: 0.45 }}
            >
              E
            </motion.span>
            {"hab".split("").map((char, i) => (
              <Letter key={i} char={char} delay={0.6 + i * 0.07} />
            ))}
          </div>

          <Ring front />
          <Sparkle />
        </motion.div>

        <motion.div
          className="loader-bar"
          initial={{ width: 0 }}
          animate={{ width: "100%" }}
          transition={{ duration: loadingTime / 1000, ease: "easeInOut" }}
        />
      </motion.div>
    </motion.div>
  );
}

export default Preloader;
