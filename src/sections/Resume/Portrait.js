import { motion } from "framer-motion";
import photo from "../../assets/images/my-pic.png";
import "./Portrait.css";

const ease = [0.22, 1, 0.36, 1];
const star = "M0 -1 Q0.14 -0.14 1 0 Q0.14 0.14 0 1 Q-0.14 0.14 -1 0 Q-0.14 -0.14 0 -1 Z";

const stars = [
  { x: 478, y: 118, size: 24, delay: 1.55 },
  { x: 522, y: 164, size: 12, delay: 1.65 },
  { x: 28, y: 640, size: 14, delay: 1.75 },
];

const strokes = ["M66 252 L28 238", "M76 228 L46 198", "M96 212 L84 176"];

function Portrait({ className = "" }) {
  return (
    <motion.div
      className={`cv-portrait ${className}`}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.3 }}
    >
      <svg className="cv-portrait-defs" aria-hidden="true" focusable="false">
        <filter
          id="cv-portrait-ring"
          x="-0.1"
          y="-0.1"
          width="1.2"
          height="1.2"
          primitiveUnits="objectBoundingBox"
          colorInterpolationFilters="sRGB"
        >
          <feMorphology in="SourceAlpha" operator="dilate" radius="0.016 0.013" result="inner" />
          <feMorphology in="SourceAlpha" operator="dilate" radius="0.03 0.0244" result="outer" />
          <feFlood floodColor="#741e31" result="smoothie" />
          <feComposite in="smoothie" in2="outer" operator="in" result="outerRing" />
          <feFlood floodColor="#f1edc9" result="cream" />
          <feComposite in="cream" in2="inner" operator="in" result="innerRing" />
          <feMerge>
            <feMergeNode in="outerRing" />
            <feMergeNode in="innerRing" />
          </feMerge>
        </filter>
      </svg>

      <svg className="cv-portrait-art" viewBox="0 0 567 697" aria-hidden="true" focusable="false">
        <motion.path
          className="cv-portrait-blob"
          d="M120 236 C126 124 236 42 360 70 C474 94 596 142 588 282 C582 386 612 474 562 562 C512 652 382 642 282 650 C170 660 -18 644 -12 524 C-6 434 58 404 58 334 C58 284 114 290 120 236 Z"
          variants={{ hidden: { scale: 0.7, rotate: -10, opacity: 0 }, shown: { scale: 1, rotate: 0, opacity: 1 } }}
          transition={{ duration: 1.1, delay: 0.7, ease }}
        />
        <motion.path
          className="cv-portrait-orbit"
          d="M404 50 C520 34 630 118 614 262 C604 368 566 428 540 470"
          variants={{ hidden: { pathLength: 0 }, shown: { pathLength: 1 } }}
          transition={{ duration: 1, delay: 1.2, ease: "easeInOut" }}
        />
      </svg>

      <motion.img
        className="cv-portrait-ring"
        src={photo}
        alt=""
        width="567"
        height="697"
        variants={{ hidden: { clipPath: "inset(100% -10% 0% -10%)" }, shown: { clipPath: "inset(-10% -10% -10% -10%)" } }}
        transition={{ duration: 0.9, delay: 0.95, ease }}
      />
      <motion.img
        className="cv-portrait-photo"
        src={photo}
        alt="Rawda Ehab in a denim jacket, holding her glasses"
        width="567"
        height="697"
        variants={{ hidden: { clipPath: "inset(100% 0% 0% 0%)" }, shown: { clipPath: "inset(0% 0% 0% 0%)" } }}
        transition={{ duration: 1, delay: 1.1, ease }}
      />

      <svg className="cv-portrait-art cv-portrait-front" viewBox="0 0 567 697" aria-hidden="true" focusable="false">
        {strokes.map((d, i) => (
          <motion.path
            key={d}
            className="cv-portrait-stroke"
            d={d}
            variants={{ hidden: { pathLength: 0, opacity: 0 }, shown: { pathLength: 1, opacity: 1 } }}
            transition={{ duration: 0.45, delay: 1.5 + i * 0.08, ease }}
          />
        ))}
        {stars.map((item) => (
          <g key={`${item.x}-${item.y}`} transform={`translate(${item.x} ${item.y}) scale(${item.size})`}>
            <motion.path
              className="cv-portrait-star"
              d={star}
              variants={{ hidden: { scale: 0, rotate: -90 }, shown: { scale: 1, rotate: 0 } }}
              transition={{ duration: 0.7, delay: item.delay, ease: [0.34, 1.56, 0.64, 1] }}
            />
          </g>
        ))}
      </svg>
    </motion.div>
  );
}

export default Portrait;
