import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import Button from "../../components/Button/Button";
import projects from "../../data/projects";
import stackCardWidth from "../../utils/stackCardWidth";
import "./About.css";

const cards = projects.filter((project) => project.about);
const words = "I'm Rawda — a UI/UX & visual designer who loves turning ideas into".split(" ");
const fancyWords = "thoughtful digital experiences.".split(" ");
const allWords = [...words, ...fancyWords];

function Word({ word, index, progress, fancy }) {
  const start = 0.36 + (index / allWords.length) * 0.3;
  const opacity = useTransform(progress, [start, start + 0.04], [0.15, 1]);

  return (
    <motion.span className={fancy ? "about-fancy" : ""} style={{ opacity }}>
      {word}{" "}
    </motion.span>
  );
}

function StackCard({ card, index, progress, width, spot, stageRef, bringToFront }) {
  const [layer, setLayer] = useState(index);
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const returning = useRef(false);
  const start = 0.36 + index * 0.02;
  const end = 0.62 + index * 0.02;
  const middle = (cards.length - 1) / 2;

  const x = useTransform(progress, [start, end], [0, spot.x]);
  const y = useTransform(progress, [start, end], [index * -4, spot.y]);
  const rotate = useTransform(progress, [start, end], [(index - middle) * 2, spot.rotate]);

  useMotionValueEvent(progress, "change", (value) => {
    const moved = dragX.get() !== 0 || dragY.get() !== 0;
    if (value < 0.7 && moved && !returning.current) {
      returning.current = true;
      setLayer(index);
      animate(dragX, 0, { duration: 0.6 });
      animate(dragY, 0, { duration: 0.6 }).then(() => (returning.current = false));
    }
  });

  return (
    <motion.div className="about-card" style={{ width, x, y, rotate, zIndex: layer }}>
      <motion.div
        className={index % 2 === 0 ? "about-card-inner about-card-mint" : "about-card-inner about-card-pink"}
        style={{ x: dragX, y: dragY }}
        drag
        dragConstraints={stageRef}
        dragTransition={{ power: 0.2, timeConstant: 200 }}
        onPointerDown={() => setLayer(bringToFront())}
        whileHover={{ scale: 1.04 }}
        whileDrag={{ scale: 1.08 }}
      >
        <img src={card.src} alt={card.alt} draggable="false" />
      </motion.div>
    </motion.div>
  );
}

function About() {
  const aboutRef = useRef(null);
  const stageRef = useRef(null);
  const topLayer = useRef(cards.length);
  const [screen, setScreen] = useState({ width: window.innerWidth, height: window.innerHeight });
  const { scrollYProgress } = useScroll({ target: aboutRef, offset: ["start end", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });

  useEffect(() => {
    const updateScreen = () => setScreen({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", updateScreen);
    return () => window.removeEventListener("resize", updateScreen);
  }, []);

  const { width, height } = screen;
  const stacked = width < 900 || height > width;
  const cardWidth = stackCardWidth(width, height);
  const pileY = useTransform(scrollYProgress, [0, 1 / 3], [-height, 0]);
  const pileOpacity = useTransform(smooth, [0, 0.06], [0, 1]);
  const pileScale = useTransform(smooth, [0, 0.33], [0.6, 1]);
  const textOpacity = useTransform(smooth, [0.3, 0.4], [0, 1]);
  const textY = useTransform(smooth, [0.25, 0.45], [80, 0]);

  const getSpot = (i) => {
    const fromTop = cards.length - 1 - i;
    const slot = fromTop % 2 === 0 ? fromTop / 2 : -(fromTop + 1) / 2;
    const arc = slot * slot * 12;
    if (stacked) {
      return { x: slot * cardWidth * 0.1, y: height * 0.2 + arc / 2, rotate: slot * 4 };
    }
    return { x: width * 0.22 + slot * cardWidth * 0.2, y: arc, rotate: slot * 6 };
  };

  return (
    <section className="about" id="about" ref={aboutRef}>
      <div className="about-stage" ref={stageRef}>
        <motion.div className="about-text" style={{ y: textY }}>
          <motion.p className="about-label" style={{ opacity: textOpacity }}>
            (01) — About
          </motion.p>

          <h2 className="about-title">
            {allWords.map((word, i) => (
              <Word key={i} word={word} index={i} progress={smooth} fancy={i >= words.length} />
            ))}
          </h2>

          <Button text="More about me →" href="#about" style={{ opacity: textOpacity }} />
        </motion.div>

        <motion.div className="about-cards" style={{ y: pileY, scale: pileScale, opacity: pileOpacity }}>
          {cards.map((card, i) => (
            <StackCard
              key={card.alt}
              card={card}
              index={i}
              progress={smooth}
              width={cardWidth}
              spot={getSpot(i)}
              stageRef={stageRef}
              bringToFront={() => ++topLayer.current}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}

export default About;
