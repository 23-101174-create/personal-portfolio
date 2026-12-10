import { useEffect, useState } from "react";
import { motion, useScroll } from "framer-motion";
import "./ChapterNav.css";

function ChapterNav({ chapters, lenis }) {
  const ids = chapters.map(([id]) => id).join(",");
  const [active, setActive] = useState(chapters[0][0]);
  const [past, setPast] = useState(false);
  const [done, setDone] = useState(false);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const sections = ids.split(",").map((id) => document.getElementById(id));
    const watch = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((section) => section && watch.observe(section));
    const hero = document.querySelector(".case-hero");
    const top = new IntersectionObserver(([entry]) => setPast(!entry.isIntersecting));
    if (hero) top.observe(hero);
    const end = document.querySelector(".case-next");
    const bottom = new IntersectionObserver(([entry]) => setDone(entry.isIntersecting));
    if (end) bottom.observe(end);
    return () => {
      watch.disconnect();
      top.disconnect();
      bottom.disconnect();
    };
  }, [ids]);

  const jump = (e, id) => {
    e.preventDefault();
    const section = document.getElementById(id);
    if (lenis.current) lenis.current.scrollTo(section, { offset: -20 });
    else section.scrollIntoView({ behavior: "smooth" });
  };

  const shown = past && !done;

  return (
    <motion.nav
      className="chapters"
      aria-label="Case study chapters"
      initial={false}
      animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      style={{ pointerEvents: shown ? "auto" : "none" }}
    >
      <span className="chapters-line" aria-hidden="true">
        <motion.span style={{ scaleX: scrollYProgress }} />
      </span>
      <ol>
        {chapters.map(([id, label]) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className={active === id ? "chapter-link is-active" : "chapter-link"}
              onClick={(e) => jump(e, id)}
              tabIndex={shown ? 0 : -1}
            >
              {active === id && (
                <motion.span
                  className="chapter-mark"
                  layoutId="chapter-mark"
                  transition={{ type: "spring", bounce: 0.3, duration: 0.6 }}
                />
              )}
              <span className="chapter-link-text">{label}</span>
            </a>
          </li>
        ))}
      </ol>
    </motion.nav>
  );
}

export default ChapterNav;
