import { useEffect } from "react";
import { motion } from "framer-motion";
import Logo from "../Logo/Logo";
import "./Curtain.css";

let ready = false;
let leaving = true;
const ease = [0.76, 0, 0.24, 1];

export const skipCurtain = () => {
  leaving = false;
};

function Curtain({ still = false }) {
  const hidden = !ready || still;

  useEffect(() => {
    ready = true;
    leaving = true;
  }, []);

  return (
    <motion.div
      className="curtain"
      aria-hidden="true"
      initial={hidden ? { y: "-100%" } : { y: 0 }}
      animate={{ y: "-100%", transition: { duration: 0.9, delay: 0.15, ease } }}
      variants={{
        leave: () =>
          leaving
            ? { y: 0, transition: { duration: 0.7, ease } }
            : { y: "-100%", transition: { duration: 0 } },
      }}
      exit="leave"
    >
      <Logo />
    </motion.div>
  );
}

export default Curtain;
