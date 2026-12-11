import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Magnet from "../../components/Magnet/Magnet";
import Pill from "../../components/Pill/Pill";
import Shape from "../../components/Shape/Shape";
import "./Goodbye.css";

const lines = ["Good things start", "with a", "conversation."];

function Word({ word, progress, start }) {
  const fill = useTransform(
    progress,
    [start, start + 0.12],
    ["rgba(246, 186, 214, 0)", "rgba(246, 186, 214, 1)"],
  );
  return (
    <motion.span className="goodbye-word" style={{ color: fill }}>
      {word}
    </motion.span>
  );
}

function Goodbye({ onWrite }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const left = useTransform(scrollYProgress, [0, 1], ["12%", "-12%"]);
  const right = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const roll = useTransform(scrollYProgress, [0, 1], [-260, 400]);
  const travel = useTransform(scrollYProgress, [0, 1], ["-20vw", "110vw"]);
  const words = lines.flatMap((line) => line.split(" "));

  let count = 0;
  return (
    <section ref={ref} className="goodbye">
      <h2 className="goodbye-title">
        {lines.map((line, i) => (
          <motion.span key={line} className="goodbye-line" style={{ x: i === 1 ? right : left }}>
            {line.split(" ").map((word) => {
              const start = 0.15 + (count++ / words.length) * 0.35;
              return <Word key={word} word={word} progress={scrollYProgress} start={start} />;
            })}
          </motion.span>
        ))}
      </h2>
      <motion.span className="goodbye-roller" style={{ x: travel, rotate: roll }} aria-hidden="true">
        <Shape kind="flower" color="var(--milkshake)" className="goodbye-flower" />
      </motion.span>
      <Magnet>
        <Pill text="Start the conversation" href="#letter-form" arrow="up" color="cream" onClick={onWrite} />
      </Magnet>
    </section>
  );
}

export default Goodbye;
