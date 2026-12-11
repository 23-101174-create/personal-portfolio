import { forwardRef } from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import Arrow from "../../components/Arrow/Arrow";
import "./CaseHero.css";

const ease = [0.22, 1, 0.36, 1];
const lines = [
  { word: "Behind", fill: "241, 211, 223", move: 140 },
  { word: "the", fill: "241, 211, 223", move: -90 },
  { word: "design.", fill: "246, 186, 214", move: 220 },
];

function Line({ word, fill, move, delay }) {
  const { scrollY } = useScroll();
  const x = useTransform(scrollY, [0, 700], [0, move]);

  return (
    <motion.span className="case-line" style={{ x, "--stroke": `rgb(${fill})` }}>
      {word.split("").map((letter, i) => (
        <span key={i} className="case-letter-mask">
          <motion.span
            className="case-letter"
            initial={{ y: "110%", color: `rgba(${fill}, 0)` }}
            animate={{ y: "0%", color: `rgba(${fill}, 1)` }}
            transition={{
              y: { duration: 0.8, delay: delay + i * 0.04, ease },
              color: { duration: 0.5, delay: delay + 0.6 + i * 0.07 },
            }}
          >
            {letter}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

const CaseHero = forwardRef(function CaseHero({ project, shot, number, intro, swept, landed }, ref) {
  const start = swept ? 0.9 : 0.35;
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 120, damping: 16 });
  const rotateY = useSpring(tiltY, { stiffness: 120, damping: 16 });
  const { scrollY } = useScroll();
  const drift = useTransform(scrollY, [0, 700], [0, -120]);

  const tilt = (e) => {
    if (e.pointerType !== "mouse") return;
    tiltX.set((e.clientY / window.innerHeight - 0.5) * -10);
    tiltY.set((e.clientX / window.innerWidth - 0.5) * 14);
  };

  return (
    <section
      className="case-hero"
      onPointerMove={tilt}
      onPointerLeave={() => {
        tiltX.set(0);
        tiltY.set(0);
      }}
    >
      <motion.div
        className="case-hero-meta"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: start, ease }}
      >
        <Link to={`/projects/${project.slug}`} className="case-back">
          <span aria-hidden="true">
            <Arrow dir="left" />
          </span>{" "}
          Project details
        </Link>
        <span className="case-sticker">Case study</span>
        <span className="case-meta-text">{project.category}</span>
        <span className="case-meta-text">{number}</span>
      </motion.div>

      <h1 className="case-words" aria-label={`Behind the design of ${project.title}`}>
        {lines.map((line, i) => (
          <Line key={line.word} {...line} delay={start + i * 0.15} />
        ))}
      </h1>

      <motion.div className="case-hero-art" style={{ y: drift, "--ratio": shot.width / shot.height }}>
        <motion.img
          ref={ref}
          src={shot.src}
          alt={project.title}
          width={shot.width}
          height={shot.height}
          style={{ rotateX, rotateY, opacity: landed ? 1 : 0 }}
          initial={swept ? false : { clipPath: "circle(0% at 50% 50%)" }}
          animate={{ clipPath: "circle(75% at 50% 50%)" }}
          transition={{ duration: 1.3, delay: 0.5, ease }}
        />
      </motion.div>

      <motion.div
        className="case-hero-foot"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: start + 0.7, ease }}
      >
        <p className="case-name">{project.title}</p>
        <p className="case-intro">{intro}</p>
      </motion.div>
    </section>
  );
});

export default CaseHero;
