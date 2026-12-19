import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import projects, { findProject } from "../../data/projects";
import "./Archive.css";

const pick = (name) => projects.find((project) => project.alt === name);

const spots = [
  { name: "Mimix poster", x: -34, y: -26, w: 15, r: -6 },
  { name: "Spotify", x: -28, y: 22, w: 18, r: 5 },
  { name: "Umm Kulthum", x: -16, y: -4, w: 14, r: -3 },
  { name: "Fruzzy", x: 32, y: -27, w: 14, r: 7 },
  { name: "City Arcade", x: 17, y: 2, w: 16, r: 4 },
  { name: "Rawda's Beauty Salon cards", x: -6, y: -33, w: 14, r: 3 },
  { name: "Little Geniuses World", x: 8, y: 34, w: 17, r: -4 },
];

function Photo({ spot, progress, index }) {
  const project = pick(spot.name);
  const fan = (index % 2 ? 1 : -1) * (2 + (index % 4));
  const x = useTransform(progress, [0.22, 0.3, 0.58], ["0vw", `${fan * 0.6}vw`, `${spot.x}vw`]);
  const y = useTransform(
    progress,
    [0, 0.2, 0.3, 0.58, 1],
    ["100vh", "0vh", `${-fan * 0.4}vh`, `${spot.y}vh`, `${spot.y - 8 - (index % 3) * 6}vh`],
  );
  const rotate = useTransform(progress, [0.2, 0.3, 0.58], [0, fan * 1.5, spot.r]);
  const scale = useTransform(progress, [0.2, 0.3, 0.58], [0.86, 0.95, 1]);

  return (
    <motion.figure
      className="archive-photo"
      style={{ x, y, rotate, scale, width: `${spot.w}vw` }}
      whileHover={{ scale: 1.08, zIndex: 20 }}
    >
      <img src={project.src} alt={project.alt} draggable="false" />
    </motion.figure>
  );
}

function Archive() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const fill = useTransform(enter, [0.35, 0.95], ["0% 0%", "0% 100%"]);
  const mainY = useTransform(scrollYProgress, [0, 0.2], ["100vh", "0vh"]);
  const mainScale = useTransform(scrollYProgress, [0, 0.2, 0.58, 1], [0.9, 1, 1.05, 1.12]);
  const main = findProject("netflix-profiles");

  return (
    <section id="archive" className="archive" ref={ref}>
      <div className="archive-sticky">
        <motion.h2 className="archive-word" style={{ backgroundPosition: fill }}>
          archive
        </motion.h2>

        <div className="archive-stage">
          {spots.filter((spot) => pick(spot.name)).map((spot, i) => (
            <Photo key={spot.name} spot={spot} progress={scrollYProgress} index={i} />
          ))}
          <motion.figure
            className="archive-photo archive-main"
            style={{ y: mainY, scale: mainScale }}
            whileHover={{ rotate: -2 }}
          >
            <img src={main.src} alt={main.alt} draggable="false" />
            <figcaption>Rawda Ehab</figcaption>
          </motion.figure>
        </div>
      </div>
    </section>
  );
}

export default Archive;
