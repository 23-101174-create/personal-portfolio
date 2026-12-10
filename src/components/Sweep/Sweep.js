import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { skipCurtain } from "../Curtain/Curtain";
import stageBox from "../../data/stage";
import "./Sweep.css";

const ease = [0.76, 0, 0.24, 1];

function Sweep({ x, y, shot, onDone }) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const radius = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
  const box = stageBox(shot);

  return (
    <div className="sweep" aria-hidden="true">
      <motion.div
        className="sweep-fill"
        initial={{ clipPath: `circle(0px at ${x}px ${y}px)` }}
        animate={{ clipPath: `circle(${radius}px at ${x}px ${y}px)` }}
        transition={{ duration: 0.75, ease }}
      />
      <motion.img
        className="sweep-image"
        src={shot.src}
        alt=""
        style={box}
        initial={{
          opacity: 0,
          scale: 0.2,
          rotate: -10,
          x: x - box.left - box.width / 2,
          y: y - box.top - box.height / 2,
        }}
        animate={{ opacity: 1, scale: 1, rotate: 0, x: 0, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3, ease }}
        onAnimationComplete={onDone}
      />
    </div>
  );
}

export function Arrival({ shot, target, onLand }) {
  const box = stageBox(shot);

  return (
    <div className="sweep" aria-hidden="true">
      <motion.div
        className="sweep-fill"
        initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
        animate={{ clipPath: "inset(0% 0% 100% 0%)" }}
        transition={{ duration: 0.9, delay: 0.25, ease }}
      />
      {target && (
        <motion.img
          className="sweep-image"
          src={shot.src}
          alt=""
          initial={box}
          animate={target}
          transition={{ duration: 0.9, ease }}
          onAnimationComplete={onLand}
        />
      )}
    </div>
  );
}

export function useSweep() {
  const navigate = useNavigate();
  const [sweep, setSweep] = useState(null);

  const start = (e, to, shot) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    skipCurtain();
    setSweep({ x: e.clientX, y: e.clientY, shot, to });
  };

  const layer = sweep && <Sweep {...sweep} onDone={() => navigate(sweep.to, { state: { swept: true } })} />;

  return [layer, start];
}

export default Sweep;
