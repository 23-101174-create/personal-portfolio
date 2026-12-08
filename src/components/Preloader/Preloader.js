import { useEffect, useState } from "react";
import { animate, motion } from "framer-motion";
import Logo from "../Logo/Logo";
import "./Preloader.css";

function Preloader({ onFinish }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const counter = animate(0, 100, {
      duration: 2.8,
      ease: [0.45, 0, 0.55, 1],
      onUpdate: (value) => setCount(Math.round(value)),
      onComplete: () => setTimeout(onFinish, 450),
    });
    return () => counter.stop();
  }, [onFinish]);

  return (
    <motion.div
      className="preloader"
      exit={{ y: "-100%" }}
      transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
    >
      <div className="preloader-box">
        <div className="preloader-logo">
          <Logo className="preloader-ghost" reveal />
          <div className="preloader-fill" style={{ clipPath: `inset(${100 - count}% 0 0 0)` }}>
            <Logo reveal />
          </div>
        </div>

        <p className="preloader-note">
          <span>{count < 100 ? "loading my world" : "all set ✦"}</span>
          <span>{count}%</span>
        </p>
      </div>
    </motion.div>
  );
}

export default Preloader;
