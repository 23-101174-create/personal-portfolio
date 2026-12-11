import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import projects, { shotOf } from "../../data/projects";
import Arrow from "../../components/Arrow/Arrow";
import "./Opening.css";

const ease = [0.22, 1, 0.36, 1];

const spots = [
  { title: "Egypt Wonders Tours", x: 0, y: -0.12, size: 1.3, layer: 3, speed: 1 },
  { title: "Netflix profiles", x: -1.12, y: 0.02, size: 0.85, layer: 2, speed: 1.35 },
  { title: "Umm Kulthum", x: 1.08, y: 0.16, size: 0.9, layer: 5, speed: 1.2 },
  { title: "Leo game", x: -0.6, y: 0.9, size: 0.82, layer: 4, speed: 1.6 },
  { title: "Low-Poly Game House", x: 0.42, y: 0.98, size: 0.62, layer: 6, speed: 1.9 },
  { title: "El Gouna cap", x: 0.08, y: -0.92, size: 0.66, layer: 1, speed: 0.8 },
  { title: "Beauty store", x: 1.02, y: -0.62, size: 0.6, layer: 1, speed: 0.9 },
  { title: "Fruzzy", x: -1.02, y: -0.72, size: 0.58, layer: 1, speed: 0.85 },
];

const look = (project) => {
  const shot = shotOf(project);
  return shot.width / shot.height > 1.7 ? project : shot;
};

const cards = spots
  .map((spot) => ({ ...spot, project: projects.find((project) => project.title === spot.title) }))
  .filter((card) => card.project);

const lerp = (a, b, t) => a + (b - a) * t;

function Letter({ char, index, total, appear }) {
  const start = (index / total) * 0.5;
  const y = useTransform(appear, [start, start + 0.5], ["110%", "0%"]);
  const rotate = useTransform(appear, [start, start + 0.5], [12, 0]);
  return (
    <motion.span className="reel-letter" style={{ y, rotate }}>
      {char === " " ? "\u00a0" : char}
    </motion.span>
  );
}

function Line({ text, appear, x, className }) {
  const chars = [...text];
  return (
    <motion.span className={className} style={{ x }} aria-hidden="true">
      {chars.map((char, i) => (
        <Letter key={i} char={char} index={i} total={chars.length} appear={appear} />
      ))}
    </motion.span>
  );
}

function Card({ card, index, intro, scroll, unit }) {
  const shot = look(card.project);
  const spread = useTransform(intro, [0.5, 1], [0, 1], { clamp: true });
  const depth = useTransform(intro, [0, 0.5, 0.9], [14, 70, 0]);
  const fly = useTransform(scroll, [0, 0.42], [0, -card.speed * 120]);
  const x = useTransform([spread, unit], ([s, u]) => s * card.x * u);
  const y = useTransform([spread, unit, fly], ([s, u, f]) => s * card.y * u + (f * window.innerHeight) / 100);
  const z = useTransform(depth, (d) => -index * d);
  const scale = useTransform(spread, (s) => lerp(0.62, card.size, s));

  return (
    <motion.div className="reel-card" style={{ x, y, z, scale, zIndex: card.layer }}>
      <Link to={`/projects/${card.project.slug}`} className="reel-card-link" aria-label={card.project.title}>
        <img
          src={shot.src}
          alt=""
          width={shot.width}
          height={shot.height}
          style={{ aspectRatio: `${shot.width} / ${shot.height}` }}
        />
        <span className="reel-card-name">
          {card.project.title} <Arrow dir="up-right" />
        </span>
      </Link>
    </motion.div>
  );
}

function Opening({ lenis }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const intro = useMotionValue(reduce ? 1 : 0);
  const unit = useMotionValue(0);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const tiltX = useSpring(mouseX, { stiffness: 50, damping: 16 });
  const tiltY = useSpring(mouseY, { stiffness: 50, damping: 16 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const turn = useTransform(intro, [0, 0.12, 0.5, 0.9], [-8, -8, 80, 0]);
  const rotateY = useTransform([turn, tiltX], ([t, m]) => t + m * 6);
  const rotateX = useTransform(tiltY, (m) => -m * 5);
  const appear = useTransform(scrollYProgress, [0.14, 0.4], [0, 1]);
  const leave = useTransform(scrollYProgress, [0.62, 1], [0, 1]);
  const extra = useTransform([appear, leave], ([a, l]) => Math.min(a * 1.6 - 0.6, 1 - l * 2.2));
  const extraY = useTransform(appear, [0.4, 1], [30, 0]);
  const leftX = useTransform(
    [leave, unit],
    ([l, u]) => -l * Math.min(u * 1.3, window.innerWidth * (window.innerWidth < 800 ? 0.12 : 0.24)),
  );
  const rightX = useTransform(
    [leave, unit],
    ([l, u]) => l * Math.min(u * 1.3, window.innerWidth * (window.innerWidth < 800 ? 0.12 : 0.24)),
  );
  const label = useTransform(leave, [0, 0.6], [1, 0]);
  const labelY = useTransform(leave, [0, 0.6], [0, -60]);
  const thread = useTransform(leave, [0.2, 1], [0, 1]);
  const hint = useTransform(scrollYProgress, [0, 0.1], [1, 0]);

  useEffect(() => {
    const size = () => {
      const small = window.innerWidth < 800;
      unit.set(
        small ? window.innerWidth * 0.25 : Math.min(window.innerHeight * 0.33, window.innerWidth * 0.21),
      );
    };
    size();
    window.addEventListener("resize", size);
    return () => window.removeEventListener("resize", size);
  }, [unit]);

  useEffect(() => {
    if (reduce) return;
    const controls = animate(intro, 1, { duration: 3, delay: 0.5, ease: [0.65, 0, 0.35, 1] });
    return () => controls.stop();
  }, [intro, reduce]);

  const move = (e) => {
    if (reduce) return;
    mouseX.set((e.clientX / window.innerWidth) * 2 - 1);
    mouseY.set((e.clientY / window.innerHeight) * 2 - 1);
  };

  const down = () => {
    const target = document.getElementById("gallery");
    if (!target) return;
    if (lenis?.current) lenis.current.scrollTo(target, { duration: 1.6 });
    else target.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="all-projects" className="reel" ref={ref} onPointerMove={move}>
      <div className="reel-stage">
        <div className="reel-words">
          <motion.p className="reel-label" style={{ opacity: label, y: labelY, scale: appear }}>
            All Projects · {projects.length}
          </motion.p>
          <h1 className="reel-title" aria-label="Made with curiosity.">
            <Line text="Made with" appear={appear} x={leftX} className="reel-line" />
            <Line text="curiosity." appear={appear} x={rightX} className="reel-line reel-line-pink" />
          </h1>
          <motion.div className="reel-extra" style={{ opacity: extra, y: extraY }}>
            <p className="reel-sub">Selected ideas, experiments & digital experiences.</p>
            <button type="button" className="reel-button" onClick={down}>
              See the work <Arrow dir="down" />
            </button>
          </motion.div>
          <motion.span className="reel-thread" style={{ scaleY: thread }} aria-hidden="true" />
        </div>

        <div className="reel-view">
          <motion.div className="reel-deck" style={{ rotateY, rotateX }}>
            {cards.map((card, i) => (
              <Card
                key={card.project.slug}
                card={card}
                index={i}
                intro={intro}
                scroll={scrollYProgress}
                unit={unit}
              />
            ))}
          </motion.div>
        </div>

        <motion.p
          className="reel-hint"
          style={{ opacity: hint }}
          initial={{ y: 20 }}
          animate={{ y: 0 }}
          transition={{ delay: 3.2, duration: 0.8, ease }}
        >
          scroll <Arrow dir="down" />
        </motion.p>
      </div>
    </section>
  );
}

export default Opening;
