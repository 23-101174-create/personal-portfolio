import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Shape from "../../components/Shape/Shape";
import photo from "../../assets/images/my-pic.png";
import "./Hello.css";

const ease = [0.22, 1, 0.36, 1];
const name = "I'm Rawda.";

const sparkles = [
  { className: "hello-spark hello-spark-1", color: "var(--sorbet)", delay: 1.7 },
  { className: "hello-spark hello-spark-2", color: "var(--smoothie)", delay: 1.85 },
  { className: "hello-spark hello-spark-3", color: "var(--cream)", delay: 2 },
];

function Hello() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const nameY = useTransform(scrollYProgress, [0, 1], ["0%", "60%"]);
  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const blobY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const blobRotate = useTransform(scrollYProgress, [0, 1], [0, 70]);
  const sideY = useTransform(scrollYProgress, [0, 1], ["0%", "-90%"]);

  return (
    <section id="about-me" className="hello" ref={ref}>
      <h1 className="hello-title" aria-label="Oh, hey! I'm Rawda.">
        <motion.span
          className="hello-hey"
          aria-hidden="true"
          initial={{ clipPath: "inset(0 100% 0 0)" }}
          animate={{ clipPath: "inset(0 0% 0 0)" }}
          transition={{ duration: 1, delay: 1.3, ease: "easeInOut" }}
        >
          Oh, hey!
        </motion.span>
        <motion.span className="hello-name" aria-hidden="true" style={{ y: nameY }}>
          {name.split("").map((letter, i) => (
            <span key={i} className="hello-mask">
              <motion.span
                initial={{ y: "105%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, delay: 0.45 + i * 0.05, ease }}
              >
                {letter === " " ? " " : letter}
              </motion.span>
            </span>
          ))}
        </motion.span>
      </h1>

      <motion.div className="hello-blob" style={{ y: blobY, rotate: blobRotate }}>
        <motion.div
          initial={{ scale: 0, rotate: -120 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", bounce: 0.35, duration: 1.4, delay: 0.6 }}
        >
          <Shape kind="flower" color="var(--milkshake)" />
        </motion.div>
      </motion.div>

      <motion.div className="hello-photo" style={{ y: photoY }}>
        <motion.img
          src={photo}
          alt="Rawda Ehab in a denim jacket, holding her glasses"
          width="567"
          height="697"
          fetchpriority="high"
          initial={{ clipPath: "inset(100% 0% 0% 0%)", y: 80 }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)", y: 0 }}
          transition={{ duration: 1.4, delay: 0.75, ease }}
        />
      </motion.div>

      {sparkles.map((sparkle) => (
        <motion.div
          key={sparkle.className}
          className={sparkle.className}
          initial={{ scale: 0, rotate: -90 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", bounce: 0.6, duration: 0.9, delay: sparkle.delay }}
        >
          <Shape kind="sparkle" color={sparkle.color} />
        </motion.div>
      ))}

      <motion.div className="hello-note" style={{ y: sideY }} aria-hidden="true">
        <motion.span
          initial={{ clipPath: "inset(0 100% 0 0)" }}
          animate={{ clipPath: "inset(0 0% 0 0)" }}
          transition={{ duration: 0.8, delay: 1.9, ease: "easeInOut" }}
        >
          that's me!
        </motion.span>
        <svg viewBox="0 0 120 90" fill="none">
          <motion.path
            d="M108 8 C 96 50, 60 70, 14 66 M30 52 L12 66 L30 80"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, delay: 2.3, ease: "easeInOut" }}
          />
        </svg>
      </motion.div>

      <p className="hello-intro">
        {["Creative Designer & Developer", "based in Egypt."].map((line, i) => (
          <span key={line} className="hello-mask">
            <motion.span
              initial={{ y: "105%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.9, delay: 1.4 + i * 0.1, ease }}
            >
              {line}
            </motion.span>
          </span>
        ))}
      </p>
    </section>
  );
}

export default Hello;
