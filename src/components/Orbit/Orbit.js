import { useEffect, useRef, useState } from "react";
import { motion, useAnimationFrame, useTransform } from "framer-motion";
import stackCardWidth from "../../utils/stackCardWidth";
import "./Orbit.css";

const star = "M50 0 C54 36 64 46 100 50 C64 54 54 64 50 100 C46 64 36 54 0 50 C36 46 46 36 50 0 Z";
const loopTime = 90;

function Orbit({ images, gather }) {
  const boxRef = useRef(null);
  const cardsRef = useRef([]);
  const turn = useRef(0);
  const paused = useRef(false);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const updateSize = () => {
      setSize({ width: boxRef.current.offsetWidth, height: boxRef.current.offsetHeight });
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  const { width, height } = size;
  const portrait = height > width;
  const rx = portrait ? width * 0.33 : Math.min(width * 0.41, 640);
  const ry = portrait ? height * 0.33 : Math.min(height * 0.3, 290);
  const cardWidth = Math.min(((Math.PI * (rx + ry)) / images.length) * 0.94, 300);
  const pileScale = (stackCardWidth(width, height) * 0.6) / cardWidth;
  const middle = (images.length - 1) / 2;

  const ringScale = useTransform(gather, [0, 1], [1, 0]);
  const ringOpacity = useTransform(gather, [0, 0.6], [1, 0]);

  useAnimationFrame((time, delta) => {
    if (!paused.current) turn.current += delta / 1000 / loopTime;
    const g = gather.get();

    cardsRef.current.forEach((card, i) => {
      if (!card) return;
      const angle = (turn.current + i / images.length) * Math.PI * 2 + Math.PI;
      const x = Math.cos(angle) * rx * (1 - g);
      const y = Math.sin(angle) * ry * (1 - g) - i * 2 * g;
      const rotate = (i - middle) * 2.5 * g;
      const scale = 1 + (pileScale - 1) * g;
      card.style.transform = `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`;
    });
  });

  return (
    <div className="orbit" ref={boxRef}>
      <motion.svg
        className="orbit-star"
        viewBox="0 0 100 100"
        initial={{ scale: 0, rotate: 0 }}
        animate={{ scale: [0, 1, 1, 0], rotate: 180 }}
        transition={{ duration: 3.2, times: [0, 0.2, 0.65, 1] }}
      >
        <path d={star} />
      </motion.svg>

      {width > 0 && (
        <motion.div
          className="orbit-spin"
          initial={{ scale: 0.3 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.3, delay: 2, ease: [0.76, 0, 0.24, 1] }}
        >
          <motion.svg className="orbit-ring" style={{ scale: ringScale, opacity: ringOpacity }}>
            <motion.ellipse
              cx={width / 2}
              cy={height / 2}
              rx={rx}
              ry={ry}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9 }}
            />
          </motion.svg>

          {images.map((image, i) => (
            <div
              key={image.alt}
              ref={(card) => (cardsRef.current[i] = card)}
              className="orbit-card"
              style={{ width: cardWidth }}
              onPointerEnter={() => (paused.current = true)}
              onPointerLeave={() => (paused.current = false)}
            >
              <motion.div
                className="orbit-card-inner"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.7 + i * 0.09 }}
              >
                <img src={image.src} alt={image.alt} draggable="false" />
              </motion.div>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}

export default Orbit;
