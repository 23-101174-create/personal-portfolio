import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import logo from "../../data/logo";
import "./Goals.css";

function Goals() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const left = useTransform(scrollYProgress, [0, 1], ["12%", "-28%"]);
  const right = useTransform(scrollYProgress, [0, 1], ["-34%", "4%"]);
  const spin = useTransform(scrollYProgress, [0, 1], [-120, 240]);

  return (
    <section className="goals" ref={ref}>
      <h2 className="goals-title">
        <motion.span style={{ x: left }}>Always curious.</motion.span>
        <motion.span style={{ x: right }}>Always creating.</motion.span>
      </h2>

      <motion.div
        className="goals-body"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.4 }}
      >
        <motion.svg
          className="goals-spark"
          viewBox="1162 3 122 128"
          style={{ rotate: spin }}
          aria-hidden="true"
        >
          <path d={logo.parts[5]} />
        </motion.svg>

        <motion.p
          variants={{ hidden: { y: 50, opacity: 0, rotate: -2 }, shown: { y: 0, opacity: 1, rotate: 0 } }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          My goal is to keep growing as a multidisciplinary designer, creating meaningful digital experiences
          that bring together thoughtful design, creativity and technology. I want to keep finding new ways to
          solve problems through design, and build things that make a real difference for the people who use
          them.
        </motion.p>

        <motion.span
          className="goals-sign"
          variants={{ hidden: { clipPath: "inset(0 100% 0 0)" }, shown: { clipPath: "inset(0 0% 0 0)" } }}
          transition={{ duration: 1, delay: 0.5, ease: "easeInOut" }}
        >
          — Rawda
        </motion.span>
      </motion.div>
    </section>
  );
}

export default Goals;
