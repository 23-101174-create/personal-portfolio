import { motion, useSpring } from "framer-motion";
import "./Magnet.css";

function Magnet({ children, strength = 0.3 }) {
  const x = useSpring(0, { stiffness: 220, damping: 14, mass: 0.6 });
  const y = useSpring(0, { stiffness: 220, damping: 14, mass: 0.6 });

  const move = (e) => {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - box.left - box.width / 2) * strength);
    y.set((e.clientY - box.top - box.height / 2) * strength);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.span className="magnet" style={{ x, y }} onPointerMove={move} onPointerLeave={reset}>
      {children}
    </motion.span>
  );
}

export default Magnet;
