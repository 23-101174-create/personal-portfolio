import { useLayoutEffect, useRef, useState } from "react";
import { motion, useMotionTemplate, useScroll, useTransform } from "framer-motion";
import "./Stretch.css";

const steps = [0, 0.14, 0.3, 0.45];

function Line({ text }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const spacing = useTransform(scrollYProgress, steps, [0.42, 0.28, -0.035, 0]);
  const width = useTransform(scrollYProgress, steps, [112, 104, 62, 72]);
  const weight = useTransform(scrollYProgress, steps, [420, 440, 800, 700]);
  const letterSpacing = useMotionTemplate`${spacing}em`;
  const fontVariationSettings = useMotionTemplate`"wdth" ${width}, "wght" ${weight}`;

  return (
    <motion.span ref={ref} className="stretch-line" style={{ letterSpacing, fontVariationSettings }}>
      {text}
    </motion.span>
  );
}

function Stretch({ text, className = "", as: Tag = "p" }) {
  const measure = useRef(null);
  const [lines, setLines] = useState([text]);

  useLayoutEffect(() => {
    const split = () => {
      if (!measure.current) return;
      const rows = [];
      let top = null;
      [...measure.current.children].forEach((word) => {
        if (word.offsetTop !== top) {
          rows.push([]);
          top = word.offsetTop;
        }
        rows[rows.length - 1].push(word.textContent.trim());
      });
      setLines(rows.map((row) => row.join(" ")));
    };
    split();
    document.fonts?.ready.then(split);
    window.addEventListener("resize", split);
    return () => window.removeEventListener("resize", split);
  }, [text]);

  return (
    <Tag className={`stretch ${className}`} aria-label={text}>
      <span className="stretch-measure" ref={measure} aria-hidden="true">
        {text.split(" ").map((word, i) => (
          <span key={i}>{word} </span>
        ))}
      </span>
      {lines.map((line, i) => (
        <Line key={`${i}-${line}`} text={line} />
      ))}
    </Tag>
  );
}

export default Stretch;
