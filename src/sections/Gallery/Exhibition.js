import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion } from "framer-motion";
import { Link } from "react-router-dom";
import Arrow from "../../components/Arrow/Arrow";
import Pill from "../../components/Pill/Pill";
import areas, { pieces } from "../../data/gallery";
import { createScene } from "./scene";

const ease = [0.22, 1, 0.36, 1];
const step = 70;
const tail = 60;
const pad = (n) => String(n).padStart(2, "0");
const runOf = (el) => el.offsetHeight - window.innerHeight * (1 + tail / 100);

function Rise({ children, delay = 0 }) {
  return (
    <span className="ex-mask">
      <motion.span
        initial={{ y: "105%" }}
        animate={{ y: 0 }}
        exit={{ y: "-105%", transition: { duration: 0.35, ease } }}
        transition={{ duration: 0.75, delay, ease }}
      >
        {children}
      </motion.span>
    </span>
  );
}

function Exhibition({ lenis }) {
  const section = useRef(null);
  const canvas = useRef(null);
  const label = useRef(null);
  const world = useRef(null);
  const live = useRef({ focus: null, blend: 0, hover: null, sway: { x: 0, y: 0 }, aim: { x: 0, y: 0 } });
  const [ready, setReady] = useState(false);
  const [spot, setSpot] = useState({ kind: "entrance", area: 0, display: null, t: 0 });
  const [focus, setFocus] = useState(null);
  const count = 1 + areas.length + pieces.length + 1;

  const fade = useRef(null);

  const scrollToPose = (index) => {
    const top = section.current.getBoundingClientRect().top + window.scrollY;
    const run = runOf(section.current);
    const y = top + (index / (count - 1)) * run;
    if (lenis.current) lenis.current.scrollTo(y, { duration: 2.2, easing: (t) => 1 - Math.pow(1 - t, 3) });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  useEffect(() => {
    let alive = true;
    let frame = 0;
    let scene = null;
    let last = "";

    const progress = () => {
      const box = section.current.getBoundingClientRect();
      const run = runOf(section.current);
      const out = Math.min(1, Math.max(0, (-box.top - run) / (window.innerHeight * (tail / 100))));
      if (fade.current) fade.current.style.opacity = out;
      return Math.min(1, Math.max(0, -box.top / run));
    };

    const start = async () => {
      await Promise.all([
        document.fonts.load("400 100px Anton"),
        document.fonts.load("400 100px Yellowtail"),
        document.fonts.load("800 40px Archivo"),
      ]).catch(() => {});
      if (!alive) return;
      scene = createScene(canvas.current, areas);
      world.current = scene;
      const size = () => scene.resize(window.innerWidth, window.innerHeight);
      size();
      window.addEventListener("resize", size);
      setReady(true);

      const tick = () => {
        if (!section.current) return;
        const state = live.current;
        state.sway.x += (state.aim.x - state.sway.x) * 0.05;
        state.sway.y += (state.aim.y - state.sway.y) * 0.05;
        const t = progress();
        const key = `${t.toFixed(5)}|${state.blend.toFixed(4)}|${state.hover}|${state.sway.x.toFixed(4)}|${state.sway.y.toFixed(4)}`;
        if (key !== last || scene.state.dirty || state.moving) {
          last = key;
          state.moving = scene.render({
            t,
            focus: state.focus,
            blend: state.blend,
            hover: state.hover,
            sway: state.sway,
          });
          const at = t * (count - 1);
          const near = Math.round(at);
          const pose = scene.poses[near];
          const settled = Math.abs(at - near) < 0.3;
          setSpot((old) => {
            const next = {
              kind: settled ? pose.kind : "walk",
              area: pose.area ?? (pose.kind === "end" ? areas.length - 1 : 0),
              display: settled && pose.kind === "piece" ? pose.display : null,
              t: Math.round(t * 200) / 200,
            };
            return old.kind === next.kind &&
              old.area === next.area &&
              old.display === next.display &&
              old.t === next.t
              ? old
              : next;
          });
        }
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);

      return () => window.removeEventListener("resize", size);
    };

    let stop = null;
    start().then((cleanup) => (stop = cleanup));
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      if (stop) stop();
      if (scene) scene.dispose();
      world.current = null;
    };
  }, [count]);

  const open = (index) => {
    if (live.current.focus !== null && live.current.focus !== index) return;
    live.current.focus = index;
    setFocus(index);
    if (lenis.current) lenis.current.stop();
    animate(live.current.blend, 1, {
      duration: 1.2,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => (live.current.blend = v),
    });
  };

  const close = () => {
    if (focus === null) return;
    setFocus(null);
    animate(live.current.blend, 0, {
      duration: 1.1,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => (live.current.blend = v),
      onComplete: () => {
        live.current.focus = null;
        if (lenis.current) lenis.current.start();
      },
    });
  };

  useEffect(() => {
    const key = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  const point = (e) => {
    const box = canvas.current.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * 2 - 1;
    const y = -((e.clientY - box.top) / box.height) * 2 + 1;
    live.current.aim = { x, y };
    if (!world.current || focus !== null) return;
    const hit = world.current.pick(x, y);
    live.current.hover = hit;
    canvas.current.style.cursor = hit !== null ? "pointer" : "";
    if (label.current && e.pointerType === "mouse") {
      label.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      label.current.classList.toggle("is-on", hit !== null);
    }
  };

  const click = (e) => {
    if (!world.current || focus !== null) return;
    const box = canvas.current.getBoundingClientRect();
    const hit = world.current.pick(
      ((e.clientX - box.left) / box.width) * 2 - 1,
      -((e.clientY - box.top) / box.height) * 2 + 1,
    );
    if (hit !== null) open(hit);
  };

  const shown = focus !== null ? pieces[focus] : spot.display !== null ? pieces[spot.display] : null;
  const shownIndex = focus !== null ? focus : spot.display;

  return (
    <section
      ref={section}
      className="ex"
      id="project-gallery"
      style={{ height: `${(count - 1) * step + 100 + tail}vh` }}
    >
      <div className="ex-stage">
        <canvas
          ref={canvas}
          className="ex-canvas"
          onPointerMove={point}
          onPointerLeave={() => {
            live.current.hover = null;
            label.current?.classList.remove("is-on");
          }}
          onClick={click}
          aria-hidden="true"
        />

        <motion.div
          className="ex-veil"
          initial={{ opacity: 1 }}
          animate={{ opacity: ready ? 0 : 1 }}
          transition={{ duration: 1.4, ease }}
        />
        <div className={`ex-dim${focus !== null ? " is-on" : ""}`} />
        <div className="ex-fade" ref={fade} />

        <div className="ex-ui">
          <div className="ex-room">
            <span className="ex-room-num">{pad(spot.area + 1)}</span>
            <span className="ex-room-name">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={spot.kind === "entrance" ? "in" : spot.area}
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "-105%" }}
                  transition={{ duration: 0.45, ease }}
                >
                  {spot.kind === "entrance" ? "The entrance" : areas[spot.area].name}
                </motion.span>
              </AnimatePresence>
            </span>
          </div>

          <AnimatePresence>
            {spot.t < 0.01 && focus === null && (
              <motion.p
                className="ex-scroll"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.6, delay: 0.3, ease }}
              >
                <span className="ex-mouse" aria-hidden="true">
                  <i />
                </span>
                Scroll to explore
              </motion.p>
            )}
          </AnimatePresence>

          <nav className="ex-rooms" aria-label="Exhibition rooms">
            <div className="ex-track" aria-hidden="true">
              <span style={{ transform: `scaleX(${spot.t})` }} />
            </div>
            <ul>
              {areas.map((area, i) => (
                <li key={area.name}>
                  <button
                    type="button"
                    className={spot.kind !== "entrance" && spot.area === i ? "is-on" : ""}
                    onClick={() =>
                      scrollToPose(1 + areas.slice(0, i).reduce((sum, a) => sum + a.pieces.length + 1, 0))
                    }
                  >
                    <em>{pad(i + 1)}</em>
                    <span className="ex-roll">
                      <span>{area.name}</span>
                      <span aria-hidden="true">{area.name}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <Link to="/projects" className="ex-back">
              <span className="ex-back-arrow" aria-hidden="true">
                <Arrow dir="left" />
              </span>
              <span className="ex-roll">
                <span>All projects</span>
                <span aria-hidden="true">All projects</span>
              </span>
            </Link>
          </nav>

          <AnimatePresence mode="wait">
            {shown && (
              <motion.div
                key={`${shownIndex}-${focus !== null}`}
                className={`ex-info${focus !== null ? " is-focus" : ""}`}
                exit={{ opacity: 0, transition: { duration: 0.3 } }}
              >
                <p className="ex-info-count">
                  <Rise>
                    {pad(shownIndex + 1)} / {pad(pieces.length)} · {shown.category}
                  </Rise>
                </p>
                <h2>
                  <Rise delay={0.06}>{shown.title}</Rise>
                </h2>
                {shown.caption && (
                  <p className="ex-info-cap">
                    <Rise delay={0.12}>{shown.caption}</Rise>
                  </p>
                )}
                <motion.div
                  className="ex-info-actions"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.2, ease }}
                >
                  <Pill text="View project" to={`/projects/${shown.slug}`} arrow="right" />
                  {focus === null ? (
                    <button type="button" className="ex-look" onClick={() => open(shownIndex)}>
                      <span className="ex-roll">
                        <span>Look closer</span>
                        <span aria-hidden="true">Look closer</span>
                      </span>
                    </button>
                  ) : (
                    <button type="button" className="ex-look" onClick={close}>
                      <span className="ex-roll">
                        <span>Back to the room</span>
                        <span aria-hidden="true">Back to the room</span>
                      </span>
                    </button>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {focus !== null && (
              <motion.button
                type="button"
                className="ex-close"
                onClick={close}
                aria-label="Back to the room"
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 90 }}
                transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.3 }}
              >
                <span />
                <span />
              </motion.button>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {spot.kind === "end" && (
              <motion.div
                className="ex-end"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.7, ease }}
              >
                <Pill text="Explore all projects" to="/projects" arrow="right" />
                <Pill text="Let's work together" to="/contact" arrow="up-right" color="dark" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <ul className="ex-sr">
          {pieces.map((piece, i) => (
            <li key={piece.id}>
              <button
                type="button"
                onFocus={() => scrollToPose(1 + areas.findIndex((a) => a.name === piece.category) + 1 + i)}
                onClick={() => open(i)}
              >
                {piece.title}
                {piece.caption ? `, ${piece.caption}` : ""}, {piece.category}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="ex-label" ref={label} aria-hidden="true">
        <span>Look closer</span>
      </div>
    </section>
  );
}

export default Exhibition;
