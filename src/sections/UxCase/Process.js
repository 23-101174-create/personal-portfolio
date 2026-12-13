import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { layers, screens, sketches, wireframes } from "../../data/campus";
import useSize from "../../hooks/useSize";
import { Mask, ease } from "./bits";
import "./Process.css";

const stages = [
  [0, "Crazy 8s", "Fast sketches, one idea per screen, drawn by hand."],
  [
    0.15,
    "One sketch steps forward",
    "The home screen, with a greeting, search, quick access and upcoming events.",
  ],
  [0.25, "Pen lines become a wireframe", "Every part is traced across and gets its place on the grid."],
  [0.46, "Three low-fi screens", "Dashboard, welcome and choose your university."],
  [
    0.57,
    "Grey boxes turn over",
    "Each piece lifts off the wireframe and shows its final design on the back.",
  ],
  [0.74, "And back into place", "Greeting, search, shortcuts, events, groups, navigation."],
  [0.88, "The final screens", "Welcome, home and interests. Select a screen to see it full size."],
];

const middle = ([a, b]) => (a + b) / 2;

function plan(w, h) {
  const wide = w >= 900;
  const ph = wide ? Math.min(h * 0.74, w * 0.56) : Math.min(h * 0.6, w * 1.25);
  const pw = ph * 0.4605;
  const pair = wide ? 1 : (w * 0.43) / pw;
  return {
    w,
    h,
    wide,
    ph,
    pw,
    pair,
    cx: wide ? w * 0.61 : w * 0.5,
    cy: wide ? h * 0.52 : h * 0.63,
    sketchX: wide ? w * 0.42 : w * 0.25,
    wireX: wide ? w * 0.75 : w * 0.75,
    spots: wide
      ? [
          { x: 0.42, y: 0.31, w: Math.min(w * 0.25, h * 0.5), turn: -1.5 },
          { x: 0.2, y: 0.71, w: Math.min(w * 0.27, h * 0.52), turn: 1.2 },
          { x: 0.53, y: 0.74, w: Math.min(w * 0.24, h * 0.48), turn: 2 },
          { x: 0.79, y: 0.52, w: h * 0.45, turn: -0.8 },
        ]
      : [
          { x: 0.27, y: 0.42, w: w * 0.44, turn: -2 },
          { x: 0.27, y: 0.62, w: w * 0.46, turn: 1.5 },
          { x: 0.28, y: 0.83, w: w * 0.42, turn: -1 },
          { x: 0.74, y: 0.62, w: w * 0.44, turn: 1.5 },
        ],
  };
}

function Sheet({ p, g, i }) {
  const sketch = sketches[i];
  const spot = g.spots[i];
  const start = 0;
  const end = 0.06 + i * 0.015;
  const x = useTransform(
    p,
    [start, end, 0.15, 0.25],
    [g.w * (spot.x + (i === 1 ? -0.12 : 0.16)), g.w * spot.x, g.w * spot.x, g.wide ? g.w * 0.92 : g.w * 1.5],
  );
  const y = useTransform(
    p,
    [start, end, 0.15, 0.25],
    [g.h * (spot.y + 0.12), g.h * spot.y, g.h * spot.y, g.h * (0.36 + i * 0.16)],
  );
  const rotate = useTransform(p, [start, end, 0.15, 0.25], [spot.turn * 9, spot.turn, spot.turn, 0]);
  const scale = useTransform(
    p,
    [0.15, 0.25, 0.44, 0.48],
    [1, (g.w * 0.07) / spot.w, (g.w * 0.07) / spot.w, 0],
  );
  const height = (spot.w * sketch.height) / sketch.width;

  return (
    <motion.img
      className="ux-pro-sheet"
      src={sketch.src}
      alt={sketch.name}
      style={{ width: spot.w, height, marginLeft: -spot.w / 2, marginTop: -height / 2, x, y, rotate, scale }}
    />
  );
}

function HomeSheet({ p, g }) {
  const sketch = sketches[3];
  const spot = g.spots[3];
  const height = g.ph * g.pair;
  const width = (height * sketch.width) / sketch.height;
  const rest = spot.w / width;
  const x = useTransform(
    p,
    [0, 0.09, 0.15, 0.25, 0.43, 0.49],
    [g.w * (spot.x + 0.1), g.w * spot.x, g.w * spot.x, g.sketchX, g.sketchX, g.wide ? g.sketchX : -width],
  );
  const y = useTransform(p, [0.15, 0.25, 0.43, 0.49], [g.h * spot.y, g.cy, g.cy, g.wide ? -height : g.cy]);
  const rotate = useTransform(p, [0, 0.09, 0.15, 0.25, 0.43, 0.49], [14, spot.turn, spot.turn, 0, 0, -8]);
  const scale = useTransform(p, [0.15, 0.2, 0.25], [rest, Math.max(rest, 1) * 1.06, 1]);

  return (
    <motion.img
      className="ux-pro-sheet is-home"
      src={sketch.src}
      alt={sketch.name}
      style={{ width, height, marginLeft: -width / 2, marginTop: -height / 2, x, y, rotate, scale }}
    />
  );
}

function Guide({ p, g, layer, i }) {
  const start = 0.25 + i * 0.022;
  const pathLength = useTransform(p, [start, start + 0.05], [0, 1]);
  const pathOffset = useTransform(p, [0.41 + i * 0.004, 0.45 + i * 0.004], [0, 1]);
  const opacity = useTransform(p, [start, start + 0.002, 0.44, 0.46], [0, 1, 1, 0]);
  if (!layer.sketch) return null;
  const height = g.ph * g.pair;
  const sheet = (height * sketches[3].width) / sketches[3].height;
  const top = g.cy - height / 2;
  const x1 = g.sketchX + sheet * 0.44;
  const x2 = g.wireX - (g.pw * g.pair) / 2;
  const bend = (x2 - x1) / 2;
  const paths = [0, 1].map((edge) => {
    const a = top + (height * layer.sketch[edge]) / 100;
    const b = top + (height * layer.wire[edge]) / 100;
    return `M${g.sketchX - sheet * 0.38} ${a} H${x1} C${x1 + bend} ${a} ${x2 - bend} ${b} ${x2} ${b}`;
  });
  return paths.map((d) => <motion.path key={d} d={d} style={{ pathLength, pathOffset, opacity }} />);
}

function Face({ image, band, g, back }) {
  const height = (g.ph * (band[1] - band[0])) / 100;
  const corner = g.pw * 0.04;
  const bottom = band[1] > 99 ? g.pw * 0.112 : corner;
  return (
    <span
      className={back ? "ux-pro-face is-back" : "ux-pro-face"}
      style={{
        width: g.pw,
        height,
        marginTop: -height / 2,
        borderRadius: `${corner}px ${corner}px ${bottom}px ${bottom}px`,
      }}
    >
      <img src={image} alt="" style={{ width: g.pw, height: g.ph, top: (-g.ph * band[0]) / 100 }} />
    </span>
  );
}

function Piece({ p, g, layer, i }) {
  const draw = 0.28 + i * 0.022;
  const gone = useTransform(p, [draw, draw + 0.05], ["inset(-2% 100% -2% 0%)", "inset(-2% 0% -2% 0%)"]);
  const clipPath = useTransform(p, (v) => (v > 0.5 ? "none" : gone.get()));
  const lift = 0.57 + i * 0.008;
  const land = 0.74 + i * 0.011;
  const away = i - (layers.length - 1) / 2;
  const from = ((middle(layer.wire) - 50) / 100) * g.ph;
  const to = ((middle(layer.home) - 50) / 100) * g.ph;
  const gap = g.ph * 0.045 * away;
  const y = useTransform(p, [lift, 0.64, 0.7, land, land + 0.05], [from, from + gap, to + gap, to + gap, to]);
  const z = useTransform(
    p,
    [lift, 0.64, land, land + 0.05],
    [0, g.pw * (0.25 + i * 0.16), g.pw * (0.25 + i * 0.16), 0],
  );
  const rotateX = useTransform(p, [0.63 + i * 0.012, 0.68 + i * 0.012], [0, 180]);
  const tag = useTransform(p, [0.63 + i * 0.012, 0.67 + i * 0.012, land - 0.01, land + 0.02], [0, 1, 1, 0]);

  const height = (g.ph * Math.max(layer.wire[1] - layer.wire[0], layer.home[1] - layer.home[0])) / 100;
  const box = { width: g.pw, height, left: -g.pw / 2, top: -height / 2 };

  return (
    <motion.div className="ux-pro-piece" style={{ y, z }}>
      <motion.div className="ux-pro-wipe" style={{ ...box, clipPath }}>
        <motion.div className="ux-pro-flip" style={{ rotateX }}>
          <Face image={wireframes[0].src} band={layer.wire} g={g} />
          <Face image={screens.home.src} band={layer.home} g={g} back />
        </motion.div>
      </motion.div>
      <motion.span className="ux-pro-tag" style={{ opacity: tag, left: g.pw * 0.56 }}>
        {layer.name}
      </motion.span>
    </motion.div>
  );
}

function Wing({ p, g, side, wire, screen, ready, onOpen }) {
  const reach = g.wide ? 1.14 : 0.86;
  const wireX = useTransform(p, [0.46, 0.51, 0.54, 0.58], [0, side * g.pw * reach, side * g.pw * reach, 0]);
  const wireScale = useTransform(p, [0.46, 0.51, 0.54, 0.58], [0.7, 0.86, 0.86, 0.7]);
  const wireFade = useTransform(p, [0.455, 0.47, 0.565, 0.58], [0, 1, 1, 0]);
  const x = useTransform(p, [0.89, 0.97], [0, side * g.pw * reach]);
  const scale = useTransform(p, [0.89, 0.97], [0.7, 0.9]);
  const rotateY = useTransform(p, [0.89, 0.93, 0.97], [0, side * -38, side * -10]);
  const opacity = useTransform(p, [0.885, 0.895], [0, 1]);
  const box = { width: g.pw, height: g.ph, marginLeft: -g.pw / 2, marginTop: -g.ph / 2 };

  return (
    <>
      <motion.img
        className="ux-pro-wing"
        src={wire.src}
        alt={`Low-fi ${wire.name}`}
        style={{ ...box, x: wireX, scale: wireScale, opacity: wireFade }}
      />
      <motion.button
        type="button"
        className="ux-pro-wing is-final"
        tabIndex={ready ? 0 : -1}
        aria-label={`Open the ${screen.name} screen`}
        onClick={() => onOpen(screen)}
        style={{ ...box, x, scale, rotateY, opacity, pointerEvents: ready ? "auto" : "none" }}
      >
        <img src={screen.src} alt="" />
      </motion.button>
    </>
  );
}

function Scene({ p, g, ready, onOpen }) {
  const x = useTransform(p, [0.43, 0.49], [g.wireX, g.cx]);
  const low = g.wide ? 1 : 0.6;
  const scale = useTransform(
    p,
    [0.43, 0.49, 0.54, 0.58, 0.89, 0.97],
    [g.pair, low, low, 1, 1, g.wide ? 0.86 : 0.6],
  );
  const rotateY = useTransform(p, [0.57, 0.64, 0.78, 0.86], [0, g.wide ? -34 : -24, g.wide ? -34 : -24, 0]);
  const rotateX = useTransform(p, [0.57, 0.64, 0.78, 0.86], [0, 16, 16, 0]);
  const shrink = useTransform(p, [0.57, 0.64, 0.78, 0.86], [1, g.wide ? 0.8 : 0.72, g.wide ? 0.8 : 0.72, 1]);
  const card = useTransform(p, [0.25, 0.4], [0, 1]);
  const cardFade = useTransform(p, [0.25, 0.26, 0.58, 0.62], [0, 1, 1, 0]);
  const paper = useTransform(p, [0.4, 0.43, 0.58, 0.62], [0, 1, 1, 0]);
  const base = useTransform(p, [0.83, 0.88], ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"]);
  const frame = useTransform(p, [0.86, 0.89], [0, 1]);
  const box = { width: g.pw, height: g.ph, left: -g.pw / 2, top: -g.ph / 2 };

  return (
    <motion.div className="ux-pro-scene" style={{ x, y: g.cy, scale }}>
      <Wing
        p={p}
        g={g}
        side={-1}
        wire={wireframes[1]}
        screen={screens.welcome}
        ready={ready}
        onOpen={onOpen}
      />
      <Wing
        p={p}
        g={g}
        side={1}
        wire={wireframes[2]}
        screen={screens.interests}
        ready={ready}
        onOpen={onOpen}
      />
      <motion.div className="ux-pro-model" style={{ rotateX, rotateY, scale: shrink }}>
        <motion.img
          className="ux-pro-paper"
          src={wireframes[0].src}
          alt=""
          style={{ ...box, opacity: paper }}
        />
        <svg className="ux-pro-card" style={box} viewBox={`0 0 ${g.pw} ${g.ph}`} aria-hidden="true">
          <motion.rect
            x="-10"
            y="-10"
            width={g.pw + 20}
            height={g.ph + 20}
            rx={g.pw * 0.112 + 10}
            style={{ pathLength: card, opacity: cardFade }}
          />
        </svg>
        <motion.span className="ux-pro-frame" style={{ ...box, opacity: frame }} />
        <motion.img
          className="ux-pro-base"
          src={screens.home.src}
          alt=""
          style={{ ...box, clipPath: base }}
        />
        {layers.map((layer, i) => (
          <Piece key={layer.name} p={p} g={g} layer={layer} i={i} />
        ))}
        <button
          type="button"
          className="ux-pro-open"
          tabIndex={ready ? 0 : -1}
          aria-label="Open the home screen"
          onClick={() => onOpen(screens.home)}
          style={{ ...box, pointerEvents: ready ? "auto" : "none" }}
        />
      </motion.div>
    </motion.div>
  );
}

function Moving({ onOpen }) {
  const ref = useRef(null);
  const { w, h } = useSize();
  const g = plan(w, h);
  const [stage, setStage] = useState(0);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(p, "change", (v) => {
    setStage(stages.reduce((found, [from], i) => (v >= from ? i : found), 0));
  });

  const [, title, text] = stages[stage];

  return (
    <section className="ux-process" id="process" ref={ref}>
      <div className="ux-pro-stage">
        <div className="ux-pro-text">
          <AnimatePresence mode="wait">
            <motion.div key={stage} exit={{ opacity: 0, transition: { duration: 0.18 } }}>
              <h2>
                <Mask>{title}</Mask>
              </h2>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2, ease }}
              >
                {text}
              </motion.p>
            </motion.div>
          </AnimatePresence>
        </div>
        {[0, 1, 2].map((i) => (
          <Sheet key={i} p={p} g={g} i={i} />
        ))}
        <HomeSheet p={p} g={g} />
        <svg className="ux-pro-guides" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
          {layers.map((layer, i) => (
            <Guide key={layer.name} p={p} g={g} layer={layer} i={i} />
          ))}
        </svg>
        <Scene p={p} g={g} ready={stage === stages.length - 1} onOpen={onOpen} />
      </div>
    </section>
  );
}

function Still({ onOpen }) {
  const groups = [
    [stages[0], sketches],
    [stages[3], wireframes],
    [stages[6], [screens.welcome, screens.home, screens.interests]],
  ];
  return (
    <section className="ux-process is-still" id="process">
      {groups.map(([[, title, text], images]) => (
        <div key={title}>
          <h2>{title}</h2>
          <p>{text}</p>
          <div className="ux-pro-row">
            {images.map((image) => (
              <button key={image.name} type="button" onClick={() => onOpen(image)}>
                <img src={image.src} width={image.width} height={image.height} alt={image.name} />
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

function Process({ onOpen }) {
  const still = useReducedMotion();
  return still ? <Still onOpen={onOpen} /> : <Moving onOpen={onOpen} />;
}

export default Process;
