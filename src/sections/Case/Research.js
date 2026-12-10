import { motion } from "framer-motion";
import Loupe from "../../components/Loupe/Loupe";
import ChapterTitle from "./ChapterTitle";
import "./Research.css";

const ease = [0.22, 1, 0.36, 1];

function Research({ number, research }) {
  return (
    <section id="research" className="case-chapter research">
      <ChapterTitle number={number} text="Research" />
      <div className="research-grid">
        <motion.figure
          className="research-art"
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.3 }}
        >
          <motion.div
            variants={{
              hidden: { clipPath: "inset(0 0 100% 0 round 14px)", rotate: -3 },
              shown: { clipPath: "inset(0 0 0% 0 round 14px)", rotate: 0 },
            }}
            transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
          >
            <Loupe image={research} alt="Research page from the brand manual" />
          </motion.div>
          <figcaption>From the brand manual · hover to look closer</figcaption>
        </motion.figure>
        <ol className="research-points">
          {research.points.map((point, i) => (
            <motion.li
              key={point}
              initial={{ x: 50, opacity: 0 }}
              whileInView={{ x: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.7, delay: i * 0.1, ease }}
            >
              <span className="research-num" aria-hidden="true">
                {i + 1}
              </span>
              <p>{point}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default Research;
