import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import eui from "../../assets/images/eui-logo.png";
import "./Story.css";

const text =
  "I'm Rawda Ehab, a creative designer and developer studying at Egypt University of Informatics. I love exploring where design, technology and people meet. I design digital products, shape visual identities and build interactive websites that feel expressive and purposeful. My work mixes creativity, problem-solving and attention to detail, from the first idea to the final experience.";

const marks = {
  design: "pink",
  technology: "blue",
  people: "lavender",
  expressive: "pink",
  "purposeful.": "blue",
};

const facts = [
  { label: "Based in", value: "Egypt" },
  { label: "Studying at", value: "Egypt University of Informatics", logo: true },
  { label: "Working across", value: "UI/UX, visual identity & front-end" },
];

function Word({ word, range, progress }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  const mark = marks[word.replace(",", "")];

  return (
    <motion.span className={mark ? `story-word story-mark story-${mark}` : "story-word"} style={{ opacity }}>
      {word}
    </motion.span>
  );
}

function Story() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.55"] });
  const words = text.split(" ");

  return (
    <section className="story">
      <motion.h2
        className="story-title"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.6 }}
      >
        <motion.span
          variants={{
            hidden: { clipPath: "inset(0 0 100% 0)", y: 40 },
            shown: { clipPath: "inset(0 0 0% 0)", y: 0 },
          }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          A little more <br /> about me.
        </motion.span>
      </motion.h2>

      <p className="story-text" ref={ref}>
        {words.map((word, i) => (
          <Word
            key={i}
            word={word}
            progress={scrollYProgress}
            range={[i / words.length, (i + 1) / words.length]}
          />
        ))}
      </p>

      <ul className="story-facts">
        {facts.map((fact, i) => (
          <motion.li
            key={fact.label}
            initial={{ rotate: i % 2 ? 4 : -4, y: 30, opacity: 0 }}
            whileInView={{ rotate: 0, y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ duration: 0.7, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            {fact.logo && <img src={eui} alt="" width="256" height="373" loading="lazy" />}
            <span>{fact.label}</span>
            <strong>{fact.value}</strong>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

export default Story;
