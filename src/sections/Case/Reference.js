import { motion } from "framer-motion";
import ChapterTitle from "./ChapterTitle";
import "./Reference.css";

function Reference({ number, image }) {
  return (
    <section id="reference" className="case-chapter reference">
      <ChapterTitle number={number} text="Reference" />
      <motion.div
        className="reference-row"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.3 }}
      >
        <motion.figure
          className="reference-art"
          style={{ "--ratio": image.width / image.height }}
          variants={{
            hidden: { rotate: -12, scale: 0.7, opacity: 0 },
            shown: { rotate: -3, scale: 1, opacity: 1 },
          }}
          transition={{ type: "spring", bounce: 0.4, duration: 1 }}
        >
          <img
            src={image.src}
            alt="The 2D reference"
            width={image.width}
            height={image.height}
            loading="lazy"
          />
        </motion.figure>
        <motion.p
          className="reference-text"
          variants={{ hidden: { x: 40, opacity: 0 }, shown: { x: 0, opacity: 1 } }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          The model started from this flat 2D illustration. I used it as a guide for the shapes and
          proportions, then built the robot up in 3D.
        </motion.p>
      </motion.div>
    </section>
  );
}

export default Reference;
