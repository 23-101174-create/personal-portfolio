import { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import Magnet from "../../components/Magnet/Magnet";
import Pill from "../../components/Pill/Pill";
import useMedia from "../../hooks/useMedia";
import useSize from "../../hooks/useSize";
import Envelope, { Back, Flap, Front, Seal } from "./Envelope";
import Arrow from "../../components/Arrow/Arrow";
import "./Opening.css";

const ease = [0.22, 1, 0.36, 1];
const lines = ["You've got", "my attention."];
const clamp = (v) => Math.min(1, Math.max(0, v));
const range = (v, a, b) => clamp((v - a) / (b - a));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

function Line({ text, index, style }) {
  return (
    <motion.span className="opening-line" style={style}>
      {text.split("").map((char, i) => (
        <span key={i} className="opening-mask">
          <motion.span
            initial={{ y: "110%", rotate: 12 }}
            animate={{ y: 0, rotate: 0 }}
            transition={{ duration: 0.9, delay: 0.3 + index * 0.18 + i * 0.03, ease }}
          >
            {char === " " ? " " : char}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

function Intro({ onWrite, style }) {
  return (
    <motion.div
      className="opening-intro"
      style={style}
      initial={{ y: 30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, delay: 1.1, ease }}
    >
      <p>Have an idea, a question, or something exciting in mind? I'd love to hear from you.</p>
      <Magnet>
        <Pill text="Write a message" href="#letter-form" arrow="down" color="pink" onClick={onWrite} />
      </Magnet>
    </motion.div>
  );
}

function Notes({ style }) {
  return (
    <motion.div className="opening-notes" style={style} aria-hidden="true">
      <motion.span
        className="opening-note opening-note-open"
        initial={{ opacity: 0, rotate: -20, scale: 0.6 }}
        animate={{ opacity: 1, rotate: -8, scale: 1 }}
        transition={{ type: "spring", bounce: 0.5, delay: 1.6 }}
      >
        open me
      </motion.span>
      <svg className="opening-arrow" viewBox="0 0 120 80">
        <motion.path
          d="M8 10 C 40 0, 80 20, 70 48 S 92 70, 110 64"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, delay: 1.8, ease }}
        />
        <motion.path
          d="M98 56 L111 64 L100 74"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.3, delay: 2.6 }}
        />
      </svg>
      <motion.span
        className="opening-note opening-note-scroll"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 2.2 }}
      >
        scroll to break the seal <Arrow dir="down" />
      </motion.span>
    </motion.div>
  );
}

function Paper() {
  return (
    <span className="paper">
      <span className="paper-dear">Dear you,</span>
      <span className="paper-title">Let's create something.</span>
      <span className="paper-lines" aria-hidden="true" />
    </span>
  );
}

function Scene({ onWrite }) {
  const ref = useRef(null);
  const { w, h } = useSize();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const width = Math.min(560, w * 0.42);
  const height = width / 1.6;
  const envTop = h * 0.68 - height / 2;
  const paper = Math.min(1100, w * 0.92);
  const top = h * 0.16;
  const tall = h - top;
  const small = (width * 0.86) / paper;

  const rise = (v) => smooth(range(v, 0.36, 0.58));
  const grow = (v) => smooth(range(v, 0.6, 0.9));
  const letterTop = (v) => mix(mix(envTop + height * 0.08, envTop - height * 0.66, rise(v)), top, grow(v));
  const letterScale = (v) => mix(small, 1, grow(v));

  const letterY = useTransform(p, (v) => letterTop(v) - top);
  const letterS = useTransform(p, letterScale);
  const letterShow = useTransform(p, (v) => (v < 0.15 ? 0 : 1));
  const letterClip = useTransform(p, (v) => {
    const shown = (envTop + height * 0.95 - letterTop(v)) / letterScale(v);
    const cut = Math.max(0, tall - shown) * (1 - grow(v));
    return `inset(0px 0px ${cut}px 0px round 18px 18px 0px 0px)`;
  });

  const turn = (v) => smooth(range(v, 0, 0.16));
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const mouseX = useSpring(tiltX, { stiffness: 90, damping: 14 });
  const mouseY = useSpring(tiltY, { stiffness: 90, damping: 14 });
  const still = (v) => 1 - range(v, 0.1, 0.2);
  const rotateX = useTransform([p, mouseX], ([v, m]) => mix(18, 0, turn(v)) + m * still(v));
  const rotateY = useTransform([p, mouseY], ([v, m]) => mix(-28, 0, turn(v)) + m * still(v));
  const rotate = useTransform(p, (v) => mix(-8, 0, turn(v)));
  const envY = useTransform(p, (v) => mix(0, h * 0.75, grow(v)));
  const envScale = useTransform(p, (v) => mix(1, 0.8, grow(v)));
  const envOpacity = useTransform(p, (v) => 1 - range(v, 0.72, 0.88));

  const open = (v) => smooth(range(v, 0.2, 0.36));
  const flapTurn = useTransform(p, (v) => mix(0, -180, open(v)));
  const flapFront = useTransform(p, (v) => (open(v) < 0.5 ? 1 : 0));
  const flapBack = useTransform(p, (v) => (open(v) < 0.5 ? 0 : 1));

  const crack = (v) => smooth(range(v, 0.12, 0.24));
  const sealOpacity = useTransform(p, (v) => 1 - range(v, 0.2, 0.27));
  const sealLeft = {
    x: useTransform(p, (v) => -width * 0.1 * crack(v)),
    y: useTransform(p, (v) => height * 0.12 * crack(v)),
    rotate: useTransform(p, (v) => -40 * crack(v)),
    opacity: sealOpacity,
  };
  const sealRight = {
    x: useTransform(p, (v) => width * 0.1 * crack(v)),
    y: useTransform(p, (v) => height * 0.08 * crack(v)),
    rotate: useTransform(p, (v) => 34 * crack(v)),
    opacity: sealOpacity,
  };

  const part = (v) => smooth(range(v, 0.04, 0.42));
  const lineOne = { x: useTransform(p, (v) => -w * 0.28 * part(v)) };
  const lineTwo = { x: useTransform(p, (v) => w * 0.28 * part(v)) };
  const titleOpacity = useTransform(p, (v) => 1 - range(v, 0.5, 0.68));
  const fade = useTransform(p, (v) => 1 - range(v, 0, 0.08));

  const tilt = (e) => {
    if (e.pointerType !== "mouse") return;
    tiltX.set((e.clientY / h - 0.5) * -14);
    tiltY.set((e.clientX / w - 0.5) * 18);
  };

  const box = { left: (w - width) / 2, top: envTop, width, height };
  const layer = { ...box, y: envY, scale: envScale, opacity: envOpacity, rotateX, rotateY, rotate };

  return (
    <section ref={ref} className="scene" aria-label="You've got my attention">
      <div className="scene-stage" onPointerMove={tilt}>
        <motion.h1 className="opening-title" style={{ opacity: titleOpacity }}>
          <Line text={lines[0]} index={0} style={lineOne} />
          <Line text={lines[1]} index={1} style={lineTwo} />
        </motion.h1>

        <motion.div
          className="scene-enter"
          initial={{ y: "70%", rotate: -12 }}
          animate={{ y: 0, rotate: 0 }}
          transition={{ type: "spring", stiffness: 50, damping: 14, delay: 0.5 }}
        >
          <motion.span className="scene-layer" style={{ ...layer, transformPerspective: 1100 }}>
            <Back />
            <Flap style={{ rotateX: flapTurn, opacity: flapBack, transformPerspective: 900 }} />
          </motion.span>

          <motion.span
            className="scene-letter"
            style={{
              left: (w - paper) / 2,
              top,
              width: paper,
              height: tall,
              y: letterY,
              scale: letterS,
              clipPath: letterClip,
              opacity: letterShow,
            }}
          >
            <Paper />
          </motion.span>

          <motion.span className="scene-layer scene-front" style={{ ...layer, transformPerspective: 1100 }}>
            <Front />
            <Flap style={{ rotateX: flapTurn, opacity: flapFront, transformPerspective: 900 }} />
            <Seal left={sealLeft} right={sealRight} />
          </motion.span>
        </motion.div>

        <Notes style={{ opacity: fade }} />
        <Intro onWrite={onWrite} style={{ opacity: fade }} />
      </div>
    </section>
  );
}

function Simple({ onWrite }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!seen) return;
    const timer = setTimeout(() => setOpen(true), 900);
    return () => clearTimeout(timer);
  }, [seen]);

  return (
    <section className="simple-opening" aria-label="You've got my attention">
      <h1 className="opening-title">
        <Line text={lines[0]} index={0} />
        <Line text={lines[1]} index={1} />
      </h1>
      <motion.button
        ref={ref}
        type="button"
        className="simple-env"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close the envelope" : "Open the envelope"}
        initial={{ y: 120, rotate: -14, opacity: 0 }}
        animate={{ y: 0, rotate: -3, opacity: 1 }}
        transition={{ type: "spring", bounce: 0.35, duration: 1.2, delay: 0.5 }}
      >
        <Envelope open={open} letter={<Paper />} />
      </motion.button>
      <Intro onWrite={onWrite} />
    </section>
  );
}

function Opening({ onWrite }) {
  const big = useMedia("(min-width: 900px) and (min-height: 560px)");
  const calm = useMedia("(prefers-reduced-motion: reduce)");

  return big && !calm ? <Scene onWrite={onWrite} /> : <Simple onWrite={onWrite} />;
}

export default Opening;
