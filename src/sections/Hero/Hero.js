import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import Button from "../../components/Button/Button";
import Marquee from "../../components/Marquee/Marquee";
import Orbit from "../../components/Orbit/Orbit";
import SplitText from "../../components/SplitText/SplitText";
import Typewriter from "../../components/Typewriter/Typewriter";
import projects from "../../data/projects";
import "./Hero.css";

const heroImages = projects.filter((project) => project.hero);

function Hero() {
  const heroRef = useRef(null);
  const tapesRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const tapesIn = useScroll({ target: tapesRef, offset: ["start end", "end end"] });
  const tapesOut = useScroll({ target: tapesRef, offset: ["end end", "end start"] });

  const spring = { stiffness: 90, damping: 24 };
  const smooth = useSpring(scrollYProgress, spring);
  const gather = useSpring(tapesIn.scrollYProgress, spring);
  const fade = useSpring(tapesOut.scrollYProgress, spring);

  const orbitY = useTransform(scrollYProgress, [0, 1], ["0vh", "100vh"]);
  const orbitOpacity = useTransform(fade, [0.05, 0.2], [1, 0]);
  const textY = useTransform(smooth, [0, 0.4], [0, -160]);
  const textOpacity = useTransform(smooth, [0, 0.25], [1, 0]);

  return (
    <>
      <section className="hero" ref={heroRef}>
        <motion.div className="hero-orbit" style={{ y: orbitY, opacity: orbitOpacity }}>
          <Orbit images={heroImages} gather={gather} />
        </motion.div>

        <motion.div className="hero-content" style={{ y: textY, opacity: textOpacity }}>
          <Typewriter className="hero-label" text="UI/UX & Visual Designer — Cairo, Egypt" delay={3.4} />

          <h1 className="hero-title">
            <SplitText text="Rawda" className="hero-rawda" delay={2.7} />
            <SplitText text="Ehab" className="hero-ehab" delay={3} stagger={0.08} />
          </h1>
        </motion.div>

        <motion.div style={{ opacity: textOpacity }}>
          <Button
            className="hero-button"
            text="See selected work ↓"
            href="#work"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 3.8 }}
          />
        </motion.div>
      </section>

      <div ref={tapesRef}>
        <Marquee />
      </div>
    </>
  );
}

export default Hero;
