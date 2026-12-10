import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Shape from "../../components/Shape/Shape";
import projects from "../../data/projects";
import "./Opening.css";

const ease = [0.22, 1, 0.36, 1];
const pick = (title) => projects.find((project) => project.title === title);

const peeks = [
  { project: pick("Egypt Wonders Tours"), wide: [-36, -24, -7], small: [-28, -31, -7] },
  { project: pick("Leo game"), wide: [35, -25, 6], small: [28, -30, 6] },
  { project: pick("Umm Kulthum"), wide: [-41, 12, 5], small: [-30, 28, 5] },
  { project: pick("Fruzzy"), wide: [37, 18, -5], small: [30, 29, -5] },
  { project: pick("Macan restaurant"), wide: [-22, 36, -3], small: [0, 36, -3] },
];

const rowWide = [-34, -17, 0, 17, 34];
const rowSmall = [-36, -18, 0, 18, 36];

function Peek({ peek, progress, index, small }) {
  const start = small ? peek.small : peek.wide;
  const row = small ? rowSmall : rowWide;
  const x = useTransform(progress, [0, 0.75], [`${start[0]}vw`, `${row[index]}vw`]);
  const y = useTransform(progress, [0, 0.75], [`${start[1]}vh`, small ? "34vh" : "33vh"]);
  const rotate = useTransform(progress, [0, 0.75], [start[2], 0]);
  const scale = useTransform(progress, [0, 0.75], [1, small ? 0.56 : 0.8]);

  return (
    <motion.div className="opening-peek" style={{ x, y, rotate, scale }}>
      <motion.img
        src={peek.project.src}
        alt={peek.project.title}
        width={peek.project.width}
        height={peek.project.height}
        initial={{ clipPath: "inset(100% 0 0 0)", y: 60 }}
        animate={{ clipPath: "inset(0% 0 0 0)", y: 0 }}
        transition={{ duration: 1, delay: 0.7 + index * 0.08, ease }}
      />
    </motion.div>
  );
}

function Opening() {
  const ref = useRef(null);
  const [small, setSmall] = useState(() => window.innerWidth < 800);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const wordsY = useTransform(scrollYProgress, [0, 0.75], ["0vh", "-10vh"]);
  const wordsScale = useTransform(scrollYProgress, [0, 0.75], [1, 0.86]);
  const hint = useTransform(scrollYProgress, [0, 0.15], [1, 0]);
  const spin = useTransform(scrollYProgress, [0, 1], [0, 200]);

  useEffect(() => {
    const resize = () => setSmall(window.innerWidth < 800);
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  return (
    <section id="all-projects" className="opening" ref={ref}>
      <div className="opening-stage">
        {peeks.map((peek, i) => (
          <Peek key={peek.project.slug} peek={peek} progress={scrollYProgress} index={i} small={small} />
        ))}

        <motion.div className="opening-words" style={{ y: wordsY, scale: wordsScale }}>
          <motion.p
            className="opening-label"
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: -4 }}
            transition={{ type: "spring", bounce: 0.5, duration: 0.9, delay: 0.3 }}
          >
            All Projects · {projects.length}
          </motion.p>

          <h1 className="opening-title" aria-label="Made with curiosity.">
            {["Made with", "curiosity."].map((line, i) => (
              <span key={line} className="opening-mask" aria-hidden="true">
                <motion.span
                  initial={{ y: "105%", skewY: 8 }}
                  animate={{ y: 0, skewY: 0 }}
                  transition={{ duration: 1, delay: 0.2 + i * 0.12, ease }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            className="opening-sub"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7, ease }}
          >
            Selected ideas, experiments & digital experiences.
          </motion.p>
        </motion.div>

        <motion.div className="opening-spark opening-spark-1" style={{ rotate: spin }} aria-hidden="true">
          <Shape kind="sparkle" color="var(--pink)" />
        </motion.div>
        <motion.div className="opening-spark opening-spark-2" style={{ rotate: spin }} aria-hidden="true">
          <Shape kind="spark" color="var(--blue)" />
        </motion.div>

        <motion.p className="opening-hint" style={{ opacity: hint }}>
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
            scroll to see the work ↓
          </motion.span>
        </motion.p>
      </div>
    </section>
  );
}

export default Opening;
