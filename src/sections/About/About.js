import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Stretch from "../../components/Stretch/Stretch";
import logo from "../../data/logo";
import "./About.css";

const text =
  "I'm Rawda Ehab, a creative designer and developer exploring the intersection of design, technology, and human experiences. I create thoughtful digital products, expressive visual identities, and interactive websites that combine creativity with purpose.";

function About() {
  const trackRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const scale = useTransform(scrollYProgress, [0, 0.4, 0.75], [0.5, 3, 40]);
  const rotate = useTransform(scrollYProgress, [0, 0.75], [-30, 90]);

  return (
    <section id="about" className="about">
      <div className="about-track" ref={trackRef}>
        <div className="about-gate">
          <motion.svg
            className="about-shape"
            viewBox="1162 3 122 128"
            style={{ scale, rotate }}
            aria-hidden="true"
          >
            <path d={logo.parts[5]} />
          </motion.svg>
        </div>
      </div>

      <div className="about-body">
        <Stretch className="about-text" text={text} />
      </div>
    </section>
  );
}

export default About;
