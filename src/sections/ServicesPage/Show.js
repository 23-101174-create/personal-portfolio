import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import services, { scenes } from "../../data/services";
import useSize from "../../hooks/useSize";
import Face from "./Face";
import { Hello, Info } from "./Words";

const gap = 170;
const total = gap * services.length;
const startOf = (scene) => (scene === 0 ? 0 : 100 + gap * (scene - 1));

const stops = scenes.flatMap((scene, i) => {
  const start = startOf(i);
  return i === 0 ? [0, 8] : [start, start + 48, start + gap - 100];
});

const track = (piece, axis) =>
  scenes.flatMap((scene, i) => {
    const from = scene.from[piece][axis];
    const to = (scene.to || scene.from)[piece][axis];
    const flips = axis === 3 ? i * 180 : 0;
    return i === 0 ? [from, from] : [from + flips, to + flips, to + flips];
  });

function Piece({ piece, scroll, scene, u }) {
  const late = (piece - 2.5) * 5;
  const times = stops.map((stop, i) => (i === 0 || i % 3 === 0 ? stop : stop + late));
  const x = useTransform(
    scroll,
    times,
    track(piece, 0).map((value) => value * u),
  );
  const y = useTransform(
    scroll,
    times,
    track(piece, 1).map((value) => value * u),
  );
  const z = useTransform(
    scroll,
    times,
    track(piece, 2).map((value) => value * u),
  );
  const rotateX = useTransform(scroll, times, track(piece, 3));
  const rotateY = useTransform(scroll, times, track(piece, 4));
  const rotate = useTransform(scroll, times, track(piece, 5));

  return (
    <motion.div className="sv-piece" style={{ x, y, z, rotateX, rotateY, rotate }}>
      {scenes.map(({ faces }, i) => (
        <div
          key={i}
          className="sv-side"
          style={{
            transform: `rotateX(${i * -180}deg)`,
            visibility: i === scene || i === scene + 1 ? "visible" : "hidden",
          }}
        >
          <motion.div
            className="sv-side"
            initial={i === 0 ? { rotateX: -90, y: 12 * u, opacity: 0 } : false}
            animate={{ rotateX: 0, y: 0, opacity: 1 }}
            transition={{ duration: 1.1, delay: 0.75 + (5 - piece) * 0.11, ease: [0.22, 1, 0.36, 1] }}
          >
            <Face face={faces[piece]} />
          </motion.div>
        </div>
      ))}
    </motion.div>
  );
}

function Show({ lenis }) {
  const ref = useRef(null);
  const { w, h } = useSize();
  const [scene, setScene] = useState(0);
  const [active, setActive] = useState(0);
  const [reading, setReading] = useState(0);
  const u = Math.min(w, h * 1.66) / 100;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const scroll = useTransform(scrollYProgress, (value) => value * total);

  useMotionValueEvent(scroll, "change", (value) => {
    const passed = scenes.filter((item, i) => value >= startOf(i) + 8);
    const near = scenes.filter((item, i) => value >= startOf(i) - 50);
    setScene(Math.max(0, passed.length - 1));
    setActive(Math.max(0, near.length - 1));
    setReading(scenes.findIndex((item, i) => value > startOf(i) - 25 && value < startOf(i) + gap - 78));
  });

  const goTo = (number) => {
    const top = ref.current.offsetTop + ((startOf(number) + 52) * h) / 100;
    if (lenis.current) lenis.current.scrollTo(top, { duration: 1.8 });
    else window.scrollTo(0, top);
  };

  return (
    <section className="sv-show" ref={ref} style={{ "--u": `${u}px` }}>
      <div className="sv-stage">
        <div className="sv-centre">
          {[0, 1, 2, 3, 4, 5].map((piece) => (
            <Piece key={piece} piece={piece} scroll={scroll} scene={scene} u={u} />
          ))}
        </div>
      </div>

      <div className="sv-words">
        <Hello />
        {services.map((service, i) => (
          <article
            key={service.id}
            className={`sv-service is-${service.look || service.id} ${reading === i + 1 ? "is-open" : ""}`}
            style={{ height: `${gap}vh` }}
          >
            <div className="sv-board">
              <Info service={service} number={i + 1} show={reading === i + 1} />
            </div>
          </article>
        ))}
      </div>

      <nav className={active > 0 ? "sv-index is-shown" : "sv-index"} aria-label="Services">
        {services.map((service, i) => (
          <button
            key={service.id}
            type="button"
            className={active === i + 1 ? "is-active" : ""}
            aria-current={active === i + 1 ? "true" : undefined}
            onClick={() => goTo(i + 1)}
          >
            <span>{service.name}</span>
            <span aria-hidden="true">{service.name}</span>
          </button>
        ))}
      </nav>
    </section>
  );
}

export default Show;
