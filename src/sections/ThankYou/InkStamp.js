import { motion } from "framer-motion";

const today = () => {
  const d = new Date();
  const two = (n) => String(n).padStart(2, "0");
  return `${two(d.getDate())} · ${two(d.getMonth() + 1)} · ${d.getFullYear()}`;
};

function InkStamp({ text, delay = 0 }) {
  return (
    <motion.svg
      className="ink-stamp"
      viewBox="0 0 220 110"
      role="img"
      aria-label={`${text} ${today()}`}
      initial={{ scale: 2.6, rotate: -2, opacity: 0 }}
      animate={{ scale: [2.6, 0.94, 1], rotate: -8, opacity: [0, 1, 1] }}
      transition={{ duration: 0.45, times: [0, 0.75, 1], ease: "easeIn", delay }}
      whileHover={{ rotate: -4, scale: 1.04 }}
    >
      <defs>
        <filter id="ink-rough">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.4" result="rough" />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.7"
            result="gaps"
          />
          <feComposite in="rough" in2="gaps" operator="in" />
        </filter>
      </defs>
      <g filter="url(#ink-rough)">
        <rect className="ink-stamp-frame" x="6" y="6" width="208" height="98" rx="8" />
        <rect className="ink-stamp-inner" x="15" y="15" width="190" height="80" rx="4" />
        <text className="ink-stamp-word" x="110" y="60" textAnchor="middle">
          {text}
        </text>
        <text className="ink-stamp-date" x="110" y="83" textAnchor="middle">
          {today()}
        </text>
      </g>
    </motion.svg>
  );
}

export default InkStamp;
