import { useLayoutEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import Loupe from "../../components/Loupe/Loupe";
import useMedia from "../../hooks/useMedia";
import ChapterTitle from "./ChapterTitle";
import Arrow from "../../components/Arrow/Arrow";
import "./Process.css";

const ease = [0.22, 1, 0.36, 1];
const pad = (n) => String(n).padStart(2, "0");
const ratioOf = (image) => image.width / image.height;

function useActive(progress, count) {
  const [active, setActive] = useState(0);
  useMotionValueEvent(progress, "change", (p) => setActive(Math.min(count - 1, Math.floor(p * count))));
  return active;
}

function Caption({ images, active }) {
  return (
    <div className="process-caption">
      <span className="process-count">
        {pad(active + 1)} / {pad(images.length)}
      </span>
      <AnimatePresence mode="wait">
        <motion.span
          key={active}
          className="process-caption-text"
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -24, opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {images[active].caption}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

function DeckCard({ image, i, count, progress }) {
  const start = i / count;
  const end = (i + 1) / count;
  const last = i === count - 1;
  const tilt = i % 2 ? 5 : -5;
  const y = useTransform(progress, [start, end], ["0vh", last ? "0vh" : "-120vh"]);
  const rotate = useTransform(
    progress,
    i === 0 ? [0, end] : [start - 1 / count, start, end],
    i === 0 ? [0, last ? 0 : -16] : [tilt, 0, last ? 0 : -16],
  );
  const scale = useTransform(progress, i === 0 ? [0, 1] : [start - 1 / count, start], [i === 0 ? 1 : 0.9, 1]);

  return (
    <motion.figure
      className="deck-card"
      style={{ "--ratio": ratioOf(image), y, rotate, scale, zIndex: count - i }}
    >
      <img src={image.src} alt={image.caption} width={image.width} height={image.height} loading="lazy" />
    </motion.figure>
  );
}

function Deck({ images }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const active = useActive(scrollYProgress, images.length);

  return (
    <div ref={ref} className="deck" style={{ height: `${images.length * 70 + 40}vh` }}>
      <div className="process-sticky">
        <div className="deck-stage">
          {images.map((image, i) => (
            <DeckCard key={image.src} image={image} i={i} count={images.length} progress={scrollYProgress} />
          ))}
        </div>
        <Caption images={images} active={active} />
      </div>
    </div>
  );
}

function Track({ images }) {
  const ref = useRef(null);
  const track = useRef(null);
  const [distance, setDistance] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], [0, -distance]);

  useLayoutEffect(() => {
    const measure = () => setDistance(Math.max(0, track.current.scrollWidth - window.innerWidth));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return (
    <div ref={ref} className="track" style={{ height: `calc(100vh + ${distance}px)` }}>
      <div className="process-sticky">
        <motion.div ref={track} className="track-row" style={{ x }}>
          <p className="track-hint">
            Page by page{" "}
            <span aria-hidden="true">
              <Arrow dir="right" />
            </span>
          </p>
          {images.map((image, i) => (
            <motion.figure
              key={image.src}
              className="track-item"
              style={{ "--ratio": ratioOf(image) }}
              initial="hidden"
              whileInView="shown"
              viewport={{ once: true, amount: 0.2 }}
            >
              <span className="track-num" aria-hidden="true">
                {pad(i + 1)}
              </span>
              <motion.img
                src={image.src}
                alt={image.caption}
                width={image.width}
                height={image.height}
                variants={{
                  hidden: { clipPath: "inset(0 0 0 100% round 14px)" },
                  shown: { clipPath: "inset(0 0 0 0% round 14px)" },
                }}
                transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
              />
              <figcaption>{image.caption}</figcaption>
            </motion.figure>
          ))}
        </motion.div>
        <span className="track-bar" aria-hidden="true">
          <motion.span style={{ scaleX: scrollYProgress }} />
        </span>
      </div>
    </div>
  );
}

function TunnelCard({ image, i, count, progress }) {
  const side = i % 2 ? 1 : -1;
  const z = useTransform(progress, (p) => (p * (count - 1) - i) * 900);
  const opacity = useTransform(z, [-2700, -1200, 0, 260], [0, 0.55, 1, 0]);
  const x = useTransform(z, [-2700, 0], [side * 280, 0]);
  const rotateY = useTransform(z, [-2700, 0, 260], [side * -28, 0, side * 12]);

  return (
    <motion.figure className="tunnel-card" style={{ "--ratio": ratioOf(image), z, x, rotateY, opacity }}>
      <img src={image.src} alt={image.caption} width={image.width} height={image.height} loading="lazy" />
    </motion.figure>
  );
}

function Tunnel({ images }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const active = useActive(scrollYProgress, images.length);

  return (
    <div ref={ref} className="tunnel" style={{ height: `${images.length * 80 + 20}vh` }}>
      <div className="process-sticky">
        <div className="tunnel-stage">
          {images.map((image, i) => (
            <TunnelCard
              key={image.src}
              image={image}
              i={i}
              count={images.length}
              progress={scrollYProgress}
            />
          ))}
        </div>
        <Caption images={images} active={active} />
      </div>
    </div>
  );
}

function OrbitView({ image, i, count, progress }) {
  const start = (i - 0.6) / count;
  const end = i / count;
  const radius = useTransform(progress, [start, end], [i === 0 ? 80 : 0, 80]);
  const clipPath = useMotionTemplate`circle(${radius}% at 50% 50%)`;
  const rotateY = useTransform(progress, [start, end], [i === 0 ? 0 : 18, 0]);
  const scale = useTransform(progress, [start, end], [i === 0 ? 1 : 1.12, 1]);

  return (
    <motion.img
      className="orbit-view"
      src={image.src}
      alt={image.caption}
      width={image.width}
      height={image.height}
      loading="lazy"
      style={{ clipPath, rotateY, scale, zIndex: i }}
    />
  );
}

function Orbit({ images }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const active = useActive(scrollYProgress, images.length);
  const needle = useTransform(scrollYProgress, [0, 1], [0, 360 - 360 / images.length]);
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 100, damping: 16 });
  const rotateY = useSpring(tiltY, { stiffness: 100, damping: 16 });

  const tilt = (e) => {
    if (e.pointerType !== "mouse") return;
    tiltX.set((e.clientY / window.innerHeight - 0.5) * -8);
    tiltY.set((e.clientX / window.innerWidth - 0.5) * 12);
  };

  return (
    <div ref={ref} className="orbit" style={{ height: `${images.length * 75 + 30}vh` }}>
      <div className="process-sticky" onPointerMove={tilt}>
        <motion.div className="orbit-stage" style={{ "--ratio": ratioOf(images[0]), rotateX, rotateY }}>
          {images.map((image, i) => (
            <OrbitView key={image.src} image={image} i={i} count={images.length} progress={scrollYProgress} />
          ))}
        </motion.div>
        <div className="orbit-dial" aria-hidden="true">
          {images.map((image, i) => (
            <span
              key={image.src}
              className={i === active ? "orbit-tick is-active" : "orbit-tick"}
              style={{ rotate: `${(360 / images.length) * i}deg` }}
            />
          ))}
          <motion.span className="orbit-needle" style={{ rotate: needle }} />
          <span className="orbit-dial-label">View</span>
        </div>
        <Caption images={images} active={active} />
      </div>
    </div>
  );
}

function Stack({ images }) {
  return (
    <div className="stack">
      {images.map((image, i) => (
        <motion.figure
          key={image.src}
          className="stack-item"
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.2 }}
        >
          <motion.img
            src={image.src}
            alt={image.caption}
            width={image.width}
            height={image.height}
            variants={{
              hidden: { clipPath: i % 2 ? "inset(0 0 0 100% round 14px)" : "inset(0 100% 0 0 round 14px)" },
              shown: { clipPath: "inset(0 0% 0 0% round 14px)" },
            }}
            transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
          />
          <figcaption>
            <b>{pad(i + 1)}</b> {image.caption}
          </figcaption>
        </motion.figure>
      ))}
    </div>
  );
}

function Single({ image }) {
  return (
    <motion.figure
      className="single"
      style={{ "--ratio": ratioOf(image) }}
      initial={{ y: 80, rotate: 4, opacity: 0 }}
      whileInView={{ y: 0, rotate: 0, opacity: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1, ease }}
    >
      <Loupe image={image} alt={image.caption} />
      <figcaption>{image.caption} · hover to look closer</figcaption>
    </motion.figure>
  );
}

const layouts = { brand: Deck, web: Track, ui: Tunnel, "3d": Orbit };

function Process({ number, title, kind, images }) {
  const small = useMedia("(max-width: 760px)");
  const reduced = useReducedMotion();
  const Layout = images.length === 1 ? Single : small || reduced ? Stack : layouts[kind];

  return (
    <section id="process" className="process">
      <div className="case-chapter process-head">
        <ChapterTitle number={number} text={title} />
      </div>
      <Layout images={images} image={images[0]} />
    </section>
  );
}

export default Process;
