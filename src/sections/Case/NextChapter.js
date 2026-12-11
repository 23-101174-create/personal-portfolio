import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform, useVelocity } from "framer-motion";
import { Link } from "react-router-dom";
import Magnet from "../../components/Magnet/Magnet";
import Pill from "../../components/Pill/Pill";
import { shotOf } from "../../data/projects";
import Arrow from "../../components/Arrow/Arrow";
import "./NextChapter.css";

function Letter({ letter, mouseX, mouseY }) {
  const ref = useRef(null);
  const lift = useTransform([mouseX, mouseY], ([x, y]) => {
    if (!ref.current) return 0;
    const box = ref.current.getBoundingClientRect();
    const distance = Math.hypot(x - box.left - box.width / 2, y - box.top - box.height / 2);
    return Math.max(0, 1 - distance / 260);
  });
  const y = useSpring(
    useTransform(lift, (v) => v * -30),
    { stiffness: 300, damping: 18 },
  );
  const scaleY = useSpring(
    useTransform(lift, (v) => 1 + v * 0.22),
    { stiffness: 300, damping: 18 },
  );
  const color = useTransform(lift, [0, 0.6], ["#f1d3df", "#f6bad6"]);

  return (
    <motion.span ref={ref} style={{ y, scaleY, color }}>
      {letter}
    </motion.span>
  );
}

function NextChapter({ project, prev, next, onGo }) {
  const box = useRef(null);
  const [hover, setHover] = useState(false);
  const mouseX = useMotionValue(-9999);
  const mouseY = useMotionValue(-9999);
  const px = useSpring(0, { stiffness: 160, damping: 20 });
  const py = useSpring(0, { stiffness: 160, damping: 20 });
  const rotate = useTransform(useVelocity(px), [-1500, 1500], [-14, 14], { clamp: true });
  const shot = shotOf(next);

  const move = (e) => {
    if (e.pointerType !== "mouse") return;
    mouseX.set(e.clientX);
    mouseY.set(e.clientY);
    const rect = box.current.getBoundingClientRect();
    px.set(e.clientX - rect.left);
    py.set(e.clientY - rect.top);
  };

  const leave = () => {
    mouseX.set(-9999);
    mouseY.set(-9999);
    setHover(false);
  };

  return (
    <section className="case-next" ref={box} onPointerMove={move} onPointerLeave={leave}>
      <motion.h2
        className="case-next-heading"
        initial={{ clipPath: "inset(0 100% 0 0)" }}
        whileInView={{ clipPath: "inset(0 0% 0 0)" }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
      >
        The next creative chapter.
      </motion.h2>
      <Link
        to={`/projects/${next.slug}/case-study`}
        className="case-next-link"
        aria-label={`Next case study: ${next.title}`}
        onClick={(e) => onGo(e, `/projects/${next.slug}/case-study`, shot)}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
        onPointerLeave={() => setHover(false)}
      >
        <span className="case-next-title" aria-hidden="true">
          {next.title.split(" ").map((word, w) => (
            <span key={w} className="case-next-word">
              {word.split("").map((letter, i) => (
                <Letter key={i} letter={letter} mouseX={mouseX} mouseY={mouseY} />
              ))}
            </span>
          ))}
        </span>
        <span className="case-next-category">
          {next.category}{" "}
          <span aria-hidden="true">
            <Arrow dir="up-right" />
          </span>
        </span>
      </Link>
      <motion.img
        className="case-next-preview"
        src={shot.src}
        alt=""
        aria-hidden="true"
        style={{ left: px, top: py, rotate, "--ratio": shot.width / shot.height }}
        animate={{ opacity: hover ? 1 : 0, scale: hover ? 1 : 0.6 }}
        transition={{ duration: 0.3 }}
      />
      <div className="case-next-links">
        <Magnet>
          <Pill
            text={`Previous: ${prev.title}`}
            to={`/projects/${prev.slug}/case-study`}
            arrow="left"
            color="cream"
            onClick={(e) => onGo(e, `/projects/${prev.slug}/case-study`, shotOf(prev))}
          />
        </Magnet>
        <Magnet>
          <Pill text="Project details" to={`/projects/${project.slug}`} arrow="up-right" color="dark" />
        </Magnet>
        <Magnet>
          <Pill text="All projects" to="/projects" arrow="right" />
        </Magnet>
      </div>
    </section>
  );
}

export default NextChapter;
