import { motion } from "framer-motion";
import Thumb from "../Thumb/Thumb";
import Arrow from "../Arrow/Arrow";
import "./ProjectCard.css";

const ease = [0.22, 1, 0.36, 1];

function ProjectCard({ project, number, delay = 0, onOpen, style, ref }) {
  const index = String(number).padStart(2, "0");

  const follow = (e) => {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - box.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - box.top}px`);
  };

  return (
    <motion.li
      ref={ref}
      layout
      className="card"
      style={style}
      exit={{ scale: 0.94, opacity: 0, transition: { duration: 0.25 } }}
      transition={{ layout: { duration: 0.6, ease } }}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.2 }}
    >
      <motion.a
        href={`/projects/${project.slug}`}
        className="card-link"
        onClick={(e) => onOpen(e, project)}
        variants={{
          hidden: { clipPath: "inset(0 0 100% 0 round 20px)" },
          shown: { clipPath: "inset(0 0 0% 0 round 20px)" },
        }}
        transition={{ duration: 0.9, delay, ease: [0.76, 0, 0.24, 1] }}
      >
        <span className="card-frame" onPointerMove={follow}>
          <Thumb project={project} className="card-thumb" />
          <span className="card-cursor" aria-hidden="true">
            open <Arrow dir="up-right" />
          </span>
        </span>

        <span className="card-meta">
          <span className="card-category">{project.category}</span>
          <span className="card-index" aria-label={`Project ${index}`}>
            <span aria-hidden="true">Project /</span>
            <span className="card-number" aria-hidden="true">
              <motion.span
                variants={{ hidden: { y: "100%" }, shown: { y: 0 } }}
                transition={{ duration: 0.7, delay: delay + 0.45, ease }}
              >
                {index}
              </motion.span>
            </span>
          </span>
        </span>

        <h3 className="card-title">
          <motion.span
            variants={{ hidden: { y: "105%" }, shown: { y: 0 } }}
            transition={{ duration: 0.8, delay: delay + 0.35, ease }}
          >
            {project.title}
          </motion.span>
        </h3>

        <p className="card-text">{project.description}</p>

        <span className="card-view">
          <span className="card-roll">
            <span>View project</span>
            <span aria-hidden="true">View project</span>
          </span>
          <span className="card-arrow" aria-hidden="true">
            <span>
              <Arrow dir="right" />
            </span>
            <span>
              <Arrow dir="right" />
            </span>
          </span>
        </span>
      </motion.a>
    </motion.li>
  );
}

export default ProjectCard;
