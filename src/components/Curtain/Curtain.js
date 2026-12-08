import { useEffect } from "react";
import { motion } from "framer-motion";
import Logo from "../Logo/Logo";
import "./Curtain.css";

let ready = false;
const ease = [0.76, 0, 0.24, 1];

function Curtain() {
  const first = !ready;

  useEffect(() => {
    ready = true;
  }, []);

  return (
    <motion.div
      className="curtain"
      aria-hidden="true"
      initial={first ? { y: "-100%" } : { y: 0 }}
      animate={{ y: "-100%", transition: { duration: 0.9, delay: 0.15, ease } }}
      exit={{ y: 0, transition: { duration: 0.7, ease } }}
    >
      <Logo />
    </motion.div>
  );
}

export default Curtain;
