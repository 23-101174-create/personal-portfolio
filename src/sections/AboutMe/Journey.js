import { useRef } from "react";
import { motion, useScroll } from "framer-motion";
import journey from "../../data/journey";
import eui from "../../assets/images/eui-logo.png";
import "./Journey.css";

const ease = [0.22, 1, 0.36, 1];

function Journey() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.7", "end 0.7"] });

  return (
    <section className="journey">
      <motion.h2 className="journey-title" initial="hidden" whileInView="shown" viewport={{ once: true }}>
        {["Learning", "by doing."].map((line, i) => (
          <span key={line} className="journey-mask">
            <motion.span
              variants={{ hidden: { y: "105%", rotate: 4 }, shown: { y: 0, rotate: 0 } }}
              transition={{ duration: 1, delay: i * 0.12, ease }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </motion.h2>

      <ol className="journey-list" ref={ref}>
        <motion.span className="journey-line" style={{ scaleY: scrollYProgress }} aria-hidden="true" />
        {journey.map((item) => (
          <motion.li
            key={item.place}
            className="journey-item"
            initial="hidden"
            whileInView="shown"
            viewport={{ once: true, amount: 0.15 }}
          >
            <motion.span
              className="journey-dot"
              variants={{ hidden: { scale: 0 }, shown: { scale: 1 } }}
              transition={{ type: "spring", bounce: 0.6, duration: 0.6 }}
              aria-hidden="true"
            />
            <motion.p
              className="journey-when"
              variants={{ hidden: { x: -60, opacity: 0 }, shown: { x: 0, opacity: 1 } }}
              transition={{ duration: 0.8, ease }}
            >
              {item.when}
            </motion.p>

            <motion.div
              className="journey-body"
              variants={{ hidden: { clipPath: "inset(0 0 100% 0)" }, shown: { clipPath: "inset(0 0 0% 0)" } }}
              transition={{ duration: 1.1, ease }}
            >
              <div className="journey-head">
                {item.logo && <img src={eui} alt="" width="256" height="373" loading="lazy" />}
                <div>
                  <h3>{item.place}</h3>
                  <p className="journey-role">{item.role}</p>
                </div>
              </div>
              <p className="journey-about">{item.about}</p>
              <ul className="journey-did">
                {item.did.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <ul className="journey-learned" aria-label="What I learned">
                {item.learned.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </motion.div>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}

export default Journey;
