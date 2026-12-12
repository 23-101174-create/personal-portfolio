import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import logo from "../../data/logo";
import "./Wordmark.css";

const bounds = (d) => {
  const numbers = d.match(/-?[\d.]+/g).map(Number);
  const xs = numbers.filter((_, i) => i % 2 === 0);
  return [Math.min(...xs), Math.max(...xs)];
};

const top = 84;
const gap = 14;
const groups = [[0], [1], [2], [3], [4]];
const letters = groups.map((group, i) => {
  const edges = group.map((part) => bounds(logo.parts[part]));
  const from = Math.min(...edges.map((e) => e[0]));
  const to = Math.max(...edges.map((e) => e[1]));
  const next = groups[i + 1] ? bounds(logo.parts[groups[i + 1][0]])[0] : to;
  return { from, width: to - from, step: next - from + gap, paths: group.map((part) => logo.parts[part]) };
});
const total = letters.reduce((sum, letter) => sum + letter.step, 0);
letters.forEach((letter, i) => {
  const before = letters.slice(0, i).reduce((sum, l) => sum + l.step, 0);
  letter.center = (before + letter.width / 2) / total;
});

function Letter({ letter, index, pointer, row }) {
  const size = useTransform(pointer, (x) => {
    if (x < 0 || !row.current) return 1;
    const width = row.current.offsetWidth;
    const distance = (x - letter.center * width) / (width * 0.1);
    return 1 - 0.64 * Math.exp(-distance * distance);
  });
  const scale = useSpring(size, { stiffness: 260, damping: 18, mass: 0.6 });
  const grow = useTransform(scale, (v) => letter.step * v);
  const height = useTransform(scale, (v) => `${v * 100}%`);

  return (
    <motion.span className="wordmark-cell" style={{ flexGrow: grow }}>
      <motion.span
        className="wordmark-lift"
        style={{ height, width: `${(letter.width / letter.step) * 100}%` }}
        variants={{ hidden: { y: "110%" }, shown: { y: 0 } }}
        transition={{ type: "spring", stiffness: 140, damping: 15, delay: index * 0.07 }}
      >
        <svg
          className="wordmark-letter"
          viewBox={`${letter.from} ${top} ${letter.width} ${logo.height - top}`}
          preserveAspectRatio="xMidYMax meet"
        >
          {letter.paths.map((d) => (
            <path key={d.length} d={d} />
          ))}
        </svg>
      </motion.span>
    </motion.span>
  );
}

function Wordmark() {
  const row = useRef(null);
  const pointer = useMotionValue(-1);

  const move = (e) => {
    const box = row.current.getBoundingClientRect();
    pointer.set(e.clientX - box.left);
  };

  const touch = (e) => {
    move(e);
    if (e.pointerType !== "mouse") setTimeout(() => pointer.set(-1), 500);
  };

  return (
    <motion.div
      ref={row}
      className="wordmark"
      style={{ aspectRatio: `${total} / ${logo.height - top}` }}
      role="img"
      aria-label="Rawda"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.4 }}
      onPointerMove={(e) => e.pointerType === "mouse" && move(e)}
      onPointerDown={touch}
      onPointerLeave={() => pointer.set(-1)}
    >
      {letters.map((letter, i) => (
        <Letter key={letter.from} letter={letter} index={i} pointer={pointer} row={row} />
      ))}
    </motion.div>
  );
}

export default Wordmark;
