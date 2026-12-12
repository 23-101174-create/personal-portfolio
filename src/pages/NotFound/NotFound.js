import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import Curtain from "../../components/Curtain/Curtain";
import Navbar from "../../components/Navbar/Navbar";
import Pill from "../../components/Pill/Pill";
import useSmoothScroll from "../../hooks/useSmoothScroll";
import "./NotFound.css";

const ease = [0.76, 0, 0.24, 1];

const rise = (delay) => ({
  initial: { y: "110%" },
  animate: { y: "0%" },
  transition: { duration: 0.9, delay, ease },
});

const floorOf = (em) => ({ x: 0.16 * em, y: 0.5 * em, rotate: -84 });

const drop = ({ x, y, rotate }, em, fast, done) => {
  const f = floorOf(em);
  if (fast) {
    x.set(f.x);
    y.set(f.y);
    rotate.set(f.rotate);
    done();
    return;
  }
  animate(rotate, [0, -6, 5, -40, f.rotate], { duration: 1.5, times: [0, 0.2, 0.4, 0.7, 1] });
  animate(x, [0, 0, f.x], { duration: 1.5, times: [0, 0.45, 1] });
  animate(y, [0, 0, f.y, f.y - 0.1 * em, f.y, f.y - 0.03 * em, f.y], {
    duration: 1.5,
    times: [0, 0.45, 0.7, 0.8, 0.88, 0.94, 1],
    ease: ["linear", "easeIn", "easeOut", "easeIn", "easeOut", "easeIn"],
    onComplete: done,
  });
};

function NotFound() {
  const lenis = useSmoothScroll();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const wrap = useRef(null);
  const em = useRef(100);
  const busy = useRef(true);
  const [placed, setPlaced] = useState(false);
  const [dragging, setDragging] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useMotionValue(0);

  useEffect(() => {
    const measure = () => {
      em.current = parseFloat(getComputedStyle(wrap.current).fontSize);
      if (!busy.current) {
        const f = floorOf(em.current);
        x.set(f.x);
        y.set(f.y);
      }
    };
    measure();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(
      () => drop({ x, y, rotate }, em.current, still, () => (busy.current = false)),
      still ? 0 : 1300,
    );
    window.addEventListener("resize", measure);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", measure);
    };
  }, [x, y, rotate]);

  const putBack = () => {
    if (placed) return;
    busy.current = true;
    setPlaced(true);
    const spring = { type: "spring", stiffness: 260, damping: 18 };
    animate(x, 0, spring);
    animate(y, 0, spring);
    animate(rotate, 0, spring);
    setTimeout(() => navigate("/"), 1100);
  };

  const settle = () => {
    const f = floorOf(em.current);
    const spring = { type: "spring", stiffness: 220, damping: 16 };
    animate(x, f.x, spring);
    animate(y, f.y, spring);
    animate(rotate, f.rotate, spring);
  };

  const release = () => {
    setDragging(false);
    if (Math.hypot(x.get(), y.get()) < em.current * 0.18) putBack();
    else settle();
  };

  return (
    <main className={`nf${placed ? " nf-placed" : ""}`}>
      <Curtain />
      <Navbar lenis={lenis} />

      <section className="nf-stage" id="not-found">
        <div className="nf-num" ref={wrap} role="img" aria-label="404">
          <span className="nf-mask">
            <motion.span {...rise(0.3)}>4</motion.span>
          </span>
          <span className="nf-gap">
            <motion.span
              className="nf-slot"
              initial={{ opacity: 0 }}
              animate={{ opacity: placed ? 0 : 1 }}
              transition={{ duration: 0.5, delay: placed ? 0 : 1.2 }}
            >
              0
            </motion.span>
            <motion.span
              className="nf-zero"
              style={{ x, y, rotate }}
              initial={{ clipPath: "inset(110% -10% -10% -10%)" }}
              animate={{ clipPath: "inset(-10% -10% -10% -10%)" }}
              transition={{ duration: 0.9, delay: 0.4, ease }}
              drag={!placed}
              dragMomentum={false}
              dragElastic={0.1}
              onDragStart={() => {
                busy.current = true;
                setDragging(true);
              }}
              onDragEnd={release}
              whileHover={placed ? undefined : { scale: 1.04 }}
            >
              0
            </motion.span>
          </span>
          <span className="nf-mask">
            <motion.span {...rise(0.5)}>4</motion.span>
          </span>

          <motion.span
            className="nf-note"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: dragging || placed ? 0 : 1, y: 0 }}
            transition={{ duration: 0.5, delay: dragging || placed ? 0 : 2.6 }}
            aria-hidden="true"
          >
            put me back
          </motion.span>
        </div>
        <div className="nf-text">
          <h1>
            <motion.span
              className="nf-tag"
              initial={{ scale: 0, rotate: -18 }}
              animate={{ scale: 1, rotate: placed ? 2 : -3 }}
              transition={{ type: "spring", stiffness: 260, damping: 14, delay: placed ? 0 : 1.1 }}
            >
              {placed ? "Fixed it, taking you home" : "This page fell apart"}
            </motion.span>
          </h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.4 }}
          >
            <strong>{pathname}</strong> doesn't exist. Drag the 0 back into place to go home.
          </motion.p>

          <motion.div
            className="nf-buttons"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.5, ease }}
          >
            <Pill text="See my work" to="/projects" arrow="right" color="dark" />
          </motion.div>
        </div>
      </section>
    </main>
  );
}

export default NotFound;
