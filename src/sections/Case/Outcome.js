import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Loupe from "../../components/Loupe/Loupe";
import ChapterTitle from "./ChapterTitle";
import "./Outcome.css";

function Outcome({ number, image, text }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.55, 1]);
  const rotate = useTransform(scrollYProgress, [0, 1], [-7, 0]);
  const apart = useTransform(scrollYProgress, [0, 1], [22, 0]);
  const left = useTransform(apart, (v) => `${-v}vw`);
  const right = useTransform(apart, (v) => `${v}vw`);
  const color = useTransform(
    scrollYProgress,
    [0.55, 1],
    ["rgba(255, 153, 227, 0)", "rgba(255, 153, 227, 1)"],
  );

  return (
    <section id="outcome" className="case-chapter outcome">
      <ChapterTitle number={number} text="The result" />
      <div className="outcome-stage" ref={ref}>
        <p className="outcome-word" aria-hidden="true">
          <motion.span style={{ x: left, color }}>The</motion.span>
          <motion.span style={{ x: right, color }}>result</motion.span>
        </p>
        <motion.figure
          className="outcome-art"
          style={
            reduced
              ? { "--ratio": image.width / image.height }
              : { "--ratio": image.width / image.height, scale, rotate }
          }
        >
          <Loupe image={image} alt={image.caption} />
        </motion.figure>
      </div>
      <motion.div
        className="outcome-text"
        initial={{ y: 40, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="outcome-caption">{image.caption}</p>
        <p>{text}</p>
        <p className="outcome-credit">Made by Rawda Ehab</p>
      </motion.div>
    </section>
  );
}

export default Outcome;
