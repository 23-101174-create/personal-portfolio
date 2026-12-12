import { useEffect, useState } from "react";
import { motion, useScroll } from "framer-motion";
import { chapters } from "../../data/campus";
import "./Chapters.css";

function Chapters({ lenis }) {
  const { scrollYProgress } = useScroll();
  const [active, setActive] = useState(0);

  useEffect(() => {
    const find = () => {
      const line = window.innerHeight / 2;
      const tops = chapters.map(
        ([id]) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity,
      );
      setActive(Math.max(0, tops.filter((top) => top <= line).length - 1));
    };
    find();
    window.addEventListener("scroll", find, { passive: true });
    return () => window.removeEventListener("scroll", find);
  }, []);

  const go = (id) => {
    const el = document.getElementById(id);
    if (lenis.current) lenis.current.scrollTo(el, { duration: 1.8 });
    else el.scrollIntoView();
  };

  return (
    <nav className="ux-chapters" aria-label="Case study chapters">
      <motion.span className="ux-chapters-line" style={{ scaleY: scrollYProgress }} aria-hidden="true" />
      <ul>
        {chapters.map(([id, name], i) => (
          <li key={id}>
            <button type="button" aria-current={i === active ? "true" : undefined} onClick={() => go(id)}>
              <span>{name}</span>
              <i />
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default Chapters;
