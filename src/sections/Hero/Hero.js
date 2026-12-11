import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import projects from "../../data/projects";
import Arrow from "../../components/Arrow/Arrow";
import "./Hero.css";

const startedHome = window.location.pathname === "/";
let played = false;

const categories = [...new Set(projects.map((project) => project.category))];
const mixed = [];
const groups = categories.map((category) => projects.filter((project) => project.category === category));
for (let i = 0; mixed.length < projects.length; i++) {
  groups.forEach((group) => group[i] && mixed.push(group[i]));
}

const ease = [0.22, 1, 0.36, 1];
const smooth = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = (a, b, t) => a + (b - a) * t;
const steps = 3;

function build(width, tall) {
  const small = width < 700;
  const list = mixed.slice(0, small ? 10 : 13);
  const height = 240;
  const sizes = list.map((project) => (project.width / project.height) * height);
  const around = sizes.reduce((sum, size) => sum + size, 0);
  const radius = around / (Math.PI * 2);
  const slices = [];
  let walked = 0;
  list.forEach((project, index) => {
    const count = Math.ceil(sizes[index] / 34);
    const piece = sizes[index] / count;
    for (let j = 0; j < count; j++) {
      slices.push({
        project,
        index,
        first: j === 0,
        width: piece,
        height,
        full: sizes[index],
        offset: j * piece,
        angle: ((walked + piece / 2) / around) * 360,
      });
      walked += piece;
    }
  });
  const lens = 3200;
  const word = Math.min(width * 0.94, tall * 1.6);
  const distance = (radius * 2 * lens) / (word * (small ? 1.02 : 0.8));
  return { slices, count: list.length, list, radius, lens, distance, small };
}

function Hero({ lenis }) {
  const reduce = useReducedMotion();
  const intro = useRef(startedHome && !played && !reduce);
  const sectionRef = useRef(null);
  const centerRef = useRef([]);
  const wordRef = useRef([]);
  const ringRef = useRef([]);
  const live = useRef({ spin: 0, phase: "load", start: 0, mouseX: 0, mouseY: 0 });
  const [size, setSize] = useState(() => [window.innerWidth, window.innerHeight]);
  const [shown, setShown] = useState(intro.current ? 0 : 99);
  const [hover, setHover] = useState(null);
  const [phase, setPhase] = useState(intro.current ? "load" : reduce ? "live" : "fly");
  const { slices, count, list, radius, lens, distance, small } = useMemo(
    () => build(size[0], size[1]),
    [size],
  );
  const loaded = useRef([]);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const { scrollYProgress: leave } = useScroll({ target: sectionRef, offset: ["end end", "end start"] });
  const stageY = useTransform(leave, [0, 1], ["0vh", "-20vh"]);

  useEffect(() => {
    const resize = () => setSize([window.innerWidth, window.innerHeight]);
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  useEffect(() => {
    if (!intro.current) return;
    document.documentElement.classList.add("is-loading");
    list.forEach((project, i) => {
      const image = new Image();
      image.onload = image.onerror = () => (loaded.current[i] = true);
      image.src = project.src;
    });
    const timer = setInterval(() => {
      setShown((done) => (done < count && loaded.current[done] ? done + 1 : done));
    }, 110);
    return () => clearInterval(timer);
  }, [list, count]);

  useEffect(() => {
    if (phase !== "load" || shown < count) return;
    const timer = setTimeout(() => setPhase("fly"), 350);
    return () => clearTimeout(timer);
  }, [phase, shown, count]);

  useEffect(() => {
    live.current.phase = phase;
    if (phase === "fly") live.current.start = performance.now();
    if (phase === "load") return;
    played = true;
    const timer = setTimeout(() => document.documentElement.classList.remove("is-loading"), 900);
    return () => clearTimeout(timer);
  }, [phase]);

  useEffect(() => () => document.documentElement.classList.remove("is-loading"), []);

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    let turned = 0;
    const tick = (now) => {
      const state = live.current;
      const dt = Math.min(now - last, 50);
      last = now;
      const loading = document.documentElement.classList.contains("is-loading");
      if (lenis?.current) loading ? lenis.current.stop() : lenis.current.start();

      let t = state.phase === "load" ? 0 : 1;
      if (state.phase === "fly") {
        t = Math.min((now - state.start) / 1800, 1);
        if (t === 1) {
          state.phase = "live";
          setPhase("live");
        }
      }
      const k = smooth(t);
      if (!reduce) state.spin -= dt * (state.phase === "load" ? 0.035 : 0.012);

      const travel = scrollYProgress.get() * steps;
      const from = Math.min(Math.floor(travel), steps - 1);
      const part = Math.min(Math.max((travel - from - 0.1) / 0.8, 0), 1);
      const goal = -(from + smooth(part)) * (360 / steps);
      turned += (goal - turned) * 0.12;

      const depth = mix(distance * 2.4, distance, k);
      const shiftX = mix(window.innerWidth * (small ? 0.12 : 0.2), 0, k);
      const shiftY = mix(window.innerHeight * -0.1, 0, k);
      const tiltX = mix(-28, -19, k) + state.mouseY * 4;
      const tiltZ = mix(-20, -15, k) + state.mouseX * 2;

      const place = `translate3d(${shiftX}px, ${shiftY}px, ${lens - depth}px)`;
      const turn = `rotateZ(${tiltZ}deg) rotateX(${tiltX}deg) rotateY(${state.spin + turned}deg)`;
      centerRef.current.forEach((center) => center && (center.style.transform = place));
      ringRef.current.forEach((ring) => {
        if (!ring) return;
        ring.style.top = `${(-radius * 0.04).toFixed(1)}px`;
        ring.style.transform = turn;
      });
      const near = lens / depth;
      wordRef.current.forEach(
        (word) => word && (word.style.transform = `translate(${shiftX * near}px, ${shiftY * near}px)`),
      );
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [radius, lens, distance, small, lenis, reduce, scrollYProgress]);

  const move = (e) => {
    live.current.mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    live.current.mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  };

  const down = () => {
    const goal = window.scrollY + window.innerHeight;
    if (lenis?.current) lenis.current.scrollTo(goal, { duration: 1.4 });
    else window.scrollTo({ top: goal, behavior: "smooth" });
  };

  const after = phase !== "load";
  const delay = intro.current ? 0.9 : 0.3;

  return (
    <section
      id="home"
      className={`hero hero-${phase}${hover !== null ? ` hero-hover hero-hover-${hover}` : ""}`}
      ref={sectionRef}
    >
      <div className="hero-pin" onPointerMove={move}>
        <motion.div className="hero-stage" style={{ y: stageY }}>
          {[0, 1].map((layer) => (
            <div key={layer} className={`hero-layer hero-layer-${layer}`} style={{ perspective: lens }}>
              <div className="hero-center" ref={(el) => (centerRef.current[layer] = el)}>
                <div className="hero-ring" ref={(el) => (ringRef.current[layer] = el)}>
                  {slices.map((slice) => {
                    const look = {
                      backgroundImage: `url(${slice.project.src})`,
                      backgroundSize: `${slice.full}px ${slice.height}px`,
                      backgroundPosition: `${layer ? -slice.offset : slice.offset + slice.width - slice.full}px 0`,
                    };
                    const box = {
                      width: slice.width + 0.8,
                      height: slice.height,
                      marginLeft: -slice.width / 2,
                      marginTop: -slice.height / 2,
                      transform: `rotateY(${slice.angle}deg) translateZ(${radius}px)`,
                    };
                    const name = `hero-card hero-card-${slice.index}${slice.index < shown ? " hero-card-in" : ""}`;
                    if (!layer) {
                      return (
                        <span key={slice.offset + slice.project.slug} className={name} style={box}>
                          <span className="hero-face hero-face-back" style={look} />
                        </span>
                      );
                    }
                    return (
                      <Link
                        key={slice.offset + slice.project.slug}
                        to={`/projects/${slice.project.slug}`}
                        className={name}
                        style={box}
                        tabIndex={slice.first ? 0 : -1}
                        aria-hidden={slice.first ? undefined : true}
                        aria-label={slice.first ? slice.project.title : undefined}
                        onMouseEnter={() => setHover(slice.index)}
                        onMouseLeave={() => setHover(null)}
                        onFocus={() => setHover(slice.index)}
                        onBlur={() => setHover(null)}
                      >
                        <span className="hero-face" style={look} />
                      </Link>
                    );
                  })}
                </div>
              </div>
              <div
                className={`hero-word hero-word-${layer}`}
                ref={(el) => (wordRef.current[layer] = el)}
                aria-hidden={layer ? true : undefined}
              >
                <motion.div
                  className="hero-word-inner"
                  initial={false}
                  animate={after ? { y: "0%" } : { y: "105%" }}
                  transition={{ duration: 1.2, delay: after ? delay - 0.5 : 0, ease }}
                >
                  <span className="hero-text">
                    <span>C</span>reative
                  </span>
                </motion.div>
              </div>
            </div>
          ))}
        </motion.div>

        <div className="hero-bottom">
          <motion.p
            className="hero-line"
            initial={false}
            animate={after ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            transition={{ duration: 0.9, delay, ease }}
          >
            I design brand identities, interfaces and websites, then build them with code.
          </motion.p>
          <motion.div
            className="hero-cta"
            initial={false}
            animate={after ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            transition={{ duration: 0.9, delay: delay + 0.1, ease }}
          >
            <button type="button" className="hero-scroll" onClick={down}>
              scroll
              <span className="hero-scroll-arrow">
                <Arrow dir="down" />
              </span>
            </button>
          </motion.div>
          <motion.div
            className="hero-ask"
            initial={false}
            animate={after ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            transition={{ duration: 0.9, delay: delay + 0.2, ease }}
          >
            <span>Starting something new?</span>
            <Link to="/contact" className="hero-talk">
              Let's talk{" "}
              <span aria-hidden="true">
                <Arrow dir="up-right" />
              </span>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
