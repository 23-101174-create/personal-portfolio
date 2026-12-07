import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import "./Orbit.css";

const star = "M50 0 C54 36 64 46 100 50 C64 54 54 64 50 100 C46 64 36 54 0 50 C36 46 46 36 50 0 Z";
const loopTime = 90;

function Orbit({ images }) {
  const boxRef = useRef(null);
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
  const left = width / 2 - rx;
  const right = width / 2 + rx;
  const middle = height / 2;
  const ring = `M ${left} ${middle} A ${rx} ${ry} 0 1 1 ${right} ${middle} A ${rx} ${ry} 0 1 1 ${left} ${middle}`;
  const cardWidth = Math.min(((Math.PI * (rx + ry)) / images.length) * 0.94, 300);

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
          <svg className="orbit-ring">
            <motion.path
              d={ring}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9 }}
            />
          </svg>

          {images.map((image, i) => (
            <motion.div
              key={image.alt}
              className="orbit-card"
              style={{
                width: cardWidth,
                offsetPath: `path("${ring}")`,
                animationDelay: `${(-i * loopTime) / images.length}s`,
                animationDuration: `${loopTime}s`,
              }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.7 + i * 0.09 }}
            >
              <img src={image.src} alt={image.alt} draggable="false" />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}

export default Orbit;
