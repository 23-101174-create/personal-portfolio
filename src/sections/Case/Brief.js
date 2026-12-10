import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import ChapterTitle from "./ChapterTitle";
import "./Brief.css";

const ease = [0.22, 1, 0.36, 1];

function Word({ word, i, count, progress }) {
  const start = (i / count) * 0.8;
  const opacity = useTransform(progress, [start, start + 0.2], [0.18, 1]);
  return <motion.span style={{ opacity }}>{word} </motion.span>;
}

function Brief({ number, lead, blocks, facts }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = lead.split(" ");

  return (
    <section id="brief" className="case-chapter brief">
      <ChapterTitle number={number} text="The brief" />
      <p className="brief-lead" ref={ref}>
        {words.map((word, i) => (
          <Word key={i} word={word} i={i} count={words.length} progress={scrollYProgress} />
        ))}
      </p>
      {blocks.length > 0 && (
        <div className="brief-blocks">
          {blocks.map(([label, text], i) => (
            <motion.div
              key={label}
              className="brief-block"
              initial="hidden"
              whileInView="shown"
              viewport={{ once: true, amount: 0.4 }}
            >
              <motion.span
                className="brief-rule"
                variants={{ hidden: { scaleY: 0 }, shown: { scaleY: 1 } }}
                transition={{ duration: 0.8, delay: i * 0.12, ease }}
              />
              <motion.h3
                variants={{ hidden: { x: -20, opacity: 0 }, shown: { x: 0, opacity: 1 } }}
                transition={{ duration: 0.6, delay: 0.2 + i * 0.12, ease }}
              >
                {label}
              </motion.h3>
              <motion.p
                variants={{ hidden: { y: 16, opacity: 0 }, shown: { y: 0, opacity: 1 } }}
                transition={{ duration: 0.6, delay: 0.3 + i * 0.12, ease }}
              >
                {text}
              </motion.p>
            </motion.div>
          ))}
        </div>
      )}
      <motion.dl
        className="brief-facts"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.5 }}
      >
        {facts.map(([label, value], i) => (
          <motion.div
            key={label}
            variants={{ hidden: { rotate: -6, y: 30, opacity: 0 }, shown: { rotate: 0, y: 0, opacity: 1 } }}
            transition={{ type: "spring", bounce: 0.4, duration: 0.7, delay: i * 0.07 }}
          >
            <dt>{label}</dt>
            <dd>{value}</dd>
          </motion.div>
        ))}
      </motion.dl>
    </section>
  );
}

export default Brief;
