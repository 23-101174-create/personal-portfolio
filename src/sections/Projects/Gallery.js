import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { skipCurtain } from "../../components/Curtain/Curtain";
import ProjectCard from "../../components/ProjectCard/ProjectCard";
import projects, { shotOf } from "../../data/projects";
import stageBox from "../../data/stage";
import "./Gallery.css";

const categories = ["All", ...new Set(projects.map((project) => project.category))];
const countOf = (category) =>
  category === "All" ? projects.length : projects.filter((project) => project.category === category).length;

const ratioOf = (project) => shotOf(project).width / shotOf(project).height;

const rowsOf = (list) => {
  const rows = [];
  for (let i = 0; i < list.length; i += 2) rows.push(list.slice(i, i + 2));
  const last = rows[rows.length - 1];
  if (rows.length > 1 && last.length === 1) rows[rows.length - 2].push(...rows.pop());
  return rows;
};

const sizesOf = (list) => {
  const sizes = {};
  rowsOf(list).forEach((row) => {
    const total = row.reduce((sum, project) => sum + ratioOf(project), 0);
    row.forEach((project) => {
      sizes[project.slug] = { "--share": ratioOf(project) / total, "--count": row.length };
    });
  });
  return sizes;
};

function Gallery() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const asked = params.get("category");
  const [active, setActive] = useState(categories.includes(asked) ? asked : "All");
  const [flying, setFlying] = useState(null);
  const shown = active === "All" ? projects : projects.filter((project) => project.category === active);
  const sizes = sizesOf(shown);

  const pick = (category) => {
    setActive(category);
    setParams(category === "All" ? {} : { category }, { replace: true, preventScrollReset: true });
  };

  const open = (e, project) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    const path = `/projects/${project.slug}`;
    const image = e.currentTarget.querySelector(".card-thumb img");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !image) {
      navigate(path);
      return;
    }
    skipCurtain();
    const box = image.getBoundingClientRect();
    const shot = shotOf(project);
    const from = { left: box.left, top: box.top, width: box.width, height: box.height };
    setFlying({ shot, path, from, to: stageBox(shot) });
  };

  return (
    <section className="gallery" id="gallery">
      <span className="gallery-thread" aria-hidden="true" />
      <div className="gallery-inner">
        <div className="gallery-bar">
          <div className="gallery-head">
            <h2 className="gallery-title">Pick a mood</h2>
            <Link to="/categories" className="gallery-folders">
              or open the folders
            </Link>
          </div>
          <LayoutGroup id="filters">
            <div className="gallery-filters" role="group" aria-label="Filter projects by category">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={active === category ? "filter filter-on" : "filter"}
                  aria-pressed={active === category}
                  onClick={() => pick(category)}
                >
                  {active === category && (
                    <motion.span
                      layoutId="filter-mark"
                      className="filter-mark"
                      transition={{ type: "spring", bounce: 0.3, duration: 0.6 }}
                    />
                  )}
                  <span className="filter-name">{category === "All" ? "All Projects" : category}</span>
                  <span className="filter-count">{countOf(category)}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
        </div>

        <p className="gallery-status" aria-live="polite">
          Showing <b>{shown.length}</b> of {projects.length} projects
          {active !== "All" && ` in ${active}`}
        </p>

        {shown.length === 0 ? (
          <p className="gallery-empty">Nothing here yet, new work is on the way.</p>
        ) : (
          <ul className="gallery-grid">
            <AnimatePresence mode="popLayout">
              {shown.map((project, i) => (
                <ProjectCard
                  key={project.slug}
                  project={project}
                  number={projects.indexOf(project) + 1}
                  style={sizes[project.slug]}
                  delay={(i % 2) * 0.12}
                  onOpen={open}
                />
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      {flying && (
        <>
          <motion.div
            className="fly-back"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
          />
          <motion.img
            className="fly-image"
            src={flying.shot.src}
            alt=""
            initial={flying.from}
            animate={flying.to}
            transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
            onAnimationComplete={() => navigate(flying.path, { state: { flown: true } })}
          />
        </>
      )}
    </section>
  );
}

export default Gallery;
