import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { animate, motion, useMotionValue, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { skipCurtain } from "../../components/Curtain/Curtain";
import useSize from "../../hooks/useSize";
import categories, { linkOf } from "../../data/categories";
import projects from "../../data/projects";
import Folder from "./Folder";
import "./Cabinet.css";

const ease = [0.22, 1, 0.36, 1];
const swoop = [0.76, 0, 0.24, 1];
const piles = [
  { x: -30, y: 34, r: -8 },
  { x: 16, y: 14, r: 5 },
  { x: -10, y: -6, r: -3 },
  { x: 26, y: -22, r: 8 },
];
const smooth = (v) => v * v * (3 - 2 * v);
const two = (n) => String(n).padStart(2, "0");

function Slot({ index, total, unfold, spread, lift, wide, away, children }) {
  const pile = piles[index % piles.length];
  const shift = ((total - 1) / 2 - index) * spread;
  const x = useTransform(unfold, (v) => (1 - smooth(v)) * (shift + pile.x));
  const y = useTransform(unfold, (v) => (1 - smooth(v)) * (pile.y + lift));
  const rotate = useTransform(unfold, (v) => (1 - smooth(v)) * pile.r);
  const scale = useTransform(unfold, (v) => 1 + (1 - smooth(v)) * 0.04);
  const start = { y: wide ? 520 : 80, rotate: wide ? pile.r * 3 : pile.r, opacity: 0 };
  const rest = { y: 0, rotate: 0, opacity: 1 };
  const gone = { y: "130vh", rotate: pile.r * 4, opacity: 1 };

  return (
    <motion.li className="cab-slot" style={wide ? { x, y, rotate, scale } : undefined}>
      <motion.div
        initial={start}
        animate={away ? gone : wide ? rest : undefined}
        whileInView={wide ? undefined : rest}
        viewport={{ once: true, amount: 0.3 }}
        transition={
          away
            ? { duration: 0.7, ease: swoop, delay: index * 0.04 }
            : { type: "spring", stiffness: 70, damping: 15, delay: wide ? 0.45 + index * 0.13 : 0.1 }
        }
      >
        {children}
      </motion.div>
    </motion.li>
  );
}

function Entering({ entering, size, onDone }) {
  const { box, shots, category } = entering;
  const wide = Math.min(size.w * 0.3, 440);

  return createPortal(
    <div className="enter" aria-hidden="true">
      <motion.div
        className="enter-cover"
        initial={{ ...box, borderRadius: 24, backgroundColor: category.tone.front }}
        animate={{
          left: 0,
          top: 0,
          width: size.w,
          height: size.h,
          borderRadius: 0,
          backgroundColor: "#f6bad6",
        }}
        transition={{ duration: 0.8, delay: 0.3, ease: swoop }}
        onAnimationComplete={onDone}
      />
      {category.previews.map((shot, i) => {
        if (!shots[i]) return null;
        const side = i - (category.previews.length - 1) / 2;
        const height = (wide * shot.height) / shot.width;
        return (
          <motion.img
            key={shot.title}
            className="enter-shot"
            src={shot.src}
            alt=""
            initial={{ ...shots[i], rotate: side * 12 }}
            animate={{
              left: size.w / 2 - wide / 2 + side * wide * 0.66,
              top: size.h / 2 - height / 2 + Math.abs(side) * 30,
              width: wide,
              height,
              rotate: side * 8,
            }}
            transition={{ duration: 0.8, ease: swoop, delay: i * 0.05 }}
          />
        );
      })}
    </div>,
    document.body,
  );
}

function Cabinet() {
  const section = useRef(null);
  const navigate = useNavigate();
  const still = useReducedMotion();
  const size = useSize();
  const [entering, setEntering] = useState(null);
  const wide = size.w >= 1000 && size.h >= 640 && !still;
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const unfold = useTransform(scrollYProgress, [0.04, 0.6], [0, 1], { clamp: true });
  const intro = useMotionValue(still ? 1 : 0);
  const fill = wide ? unfold : intro;
  const clip = useTransform(fill, (v) => `inset(-10% ${(1 - v) * 100}% -10% 0)`);

  useEffect(() => {
    if (wide || still) return;
    const run = animate(intro, 1, { duration: 1.4, delay: 0.9, ease });
    return () => run.stop();
  }, [wide, still, intro]);

  const pad = Math.min(64, Math.max(24, size.w * 0.04));
  const room = Math.min(1320, size.w - pad * 2);
  const gap = 28;
  const spread = (room - gap * (categories.length - 1)) / categories.length + gap;

  const enter = (e, node) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    const index = [...node.closest(".cab-grid").querySelectorAll(".folder")].indexOf(node);
    const category = categories[index];
    if (still) {
      navigate(linkOf(category.name));
      return;
    }
    const read = (el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, top: r.top, width: r.width, height: r.height };
    };
    skipCurtain();
    setEntering({
      index,
      category,
      box: read(node.querySelector(".folder-front")),
      shots: [...node.querySelectorAll(".folder-paper img")].map(read),
    });
  };

  const headline = ["A little bit of", "everything."];

  return (
    <section ref={section} id="categories-page" className={wide ? "cab cab-wide" : "cab"}>
      <div className="cab-stage">
        <header className="cab-head">
          <motion.p
            className="cab-label"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.3, ease }}
          >
            <span>Categories</span>
            <span>
              {two(categories.length)} folders · {two(projects.length)} projects
            </span>
          </motion.p>

          <h1 className="cab-title" aria-label={headline.join(" ")}>
            {headline.map((line, i) => (
              <span key={line} className="cab-line" aria-hidden="true">
                <motion.span
                  className="cab-words"
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1, delay: 0.15 + i * 0.12, ease }}
                >
                  <span className="cab-outline">{line}</span>
                  <motion.span className="cab-fill" style={{ clipPath: clip }}>
                    {line}
                  </motion.span>
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.div
            className="cab-sub"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.55, ease }}
          >
            <p>Different ideas. Different disciplines. One creative mind.</p>
            {wide && <span className="cab-hint">scroll to open the drawer</span>}
          </motion.div>
        </header>

        <ul className="cab-grid" style={{ "--cols": categories.length }}>
          {categories.map((category, i) => (
            <Slot
              key={category.name}
              index={i}
              total={categories.length}
              unfold={unfold}
              spread={spread}
              lift={-size.h * 0.1}
              wide={wide}
              away={entering && entering.index !== i}
            >
              <Folder
                category={category}
                index={i}
                forced={entering && entering.index === i}
                onEnter={enter}
              />
            </Slot>
          ))}
        </ul>
      </div>

      {entering && (
        <Entering entering={entering} size={size} onDone={() => navigate(linkOf(entering.category.name))} />
      )}
    </section>
  );
}

export default Cabinet;
