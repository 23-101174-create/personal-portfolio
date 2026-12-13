import { useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "framer-motion";
import Pill from "../../components/Pill/Pill";
import Shape from "../../components/Shape/Shape";
import projects from "../../data/projects";
import "./Work.css";

const work = projects.filter((project) => project.place === "work");

function Work() {
  const trackRef = useRef(null);
  const rowRef = useRef(null);
  const [distance, setDistance] = useState(0);
  const [open, setOpen] = useState(null);

  useLayoutEffect(() => {
    const row = rowRef.current;
    const measure = () => setDistance(Math.max(0, row.offsetWidth - row.parentElement.clientWidth));
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    observer.observe(row.parentElement);
    measure();
    return () => observer.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const x = useTransform(smooth, (value) => -Math.min(value / 0.9, 1) * distance);

  return (
    <section id="work" className="work" ref={trackRef}>
      <div className="work-sticky">
        <motion.div className="work-row" ref={rowRef} style={{ x }}>
          <h2 className="work-title">
            selected
            <br />
            work
          </h2>

          {work.map((project, i) => (
            <motion.article
              key={project.alt}
              className="work-card"
              initial={{ y: 80, rotate: i % 2 ? 4 : -4, opacity: 0 }}
              whileInView={{ y: 0, rotate: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ type: "spring", bounce: 0.35, duration: 1 }}
            >
              <Shape kind="burst" color="var(--bg)" stroke="var(--sorbet)" className="work-sticker">
                <span>{project.category}</span>
              </Shape>
              <div className="work-image">
                <img
                  src={project.src}
                  alt={project.alt}
                  width={project.width}
                  height={project.height}
                  draggable="false"
                />
              </div>
              <div className="work-info">
                <h3>{project.alt}</h3>
                <Pill text="view project" arrow="right" color="dark" onClick={() => setOpen(project)} />
              </div>
            </motion.article>
          ))}
        </motion.div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            <motion.div
              className="viewer-card"
              initial={{ y: 80, scale: 0.9, rotate: -3 }}
              animate={{ y: 0, scale: 1, rotate: 0 }}
              exit={{ y: 60, scale: 0.9, rotate: 3 }}
              transition={{ type: "spring", bounce: 0.3, duration: 0.6 }}
              onClick={(e) => e.stopPropagation()}
            >
              <img src={open.src} alt={open.alt} />
              <div className="viewer-info">
                <div>
                  <span className="viewer-category">{open.category}</span>
                  <h3>{open.alt}</h3>
                </div>
                <Pill text="close ✕" color="pink" onClick={() => setOpen(null)} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export default Work;
