import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useLocation } from "react-router-dom";
import Curtain from "../../components/Curtain/Curtain";
import Navbar from "../../components/Navbar/Navbar";
import Shape from "../../components/Shape/Shape";
import useSmoothScroll from "../../hooks/useSmoothScroll";
import Envelope from "../../sections/ContactMe/Envelope";
import InkStamp from "../../sections/ThankYou/InkStamp";
import Signature from "../../sections/ThankYou/Signature";
import PostButtons from "../../sections/ThankYou/PostButtons";
import "./ThankYou.css";

const ease = [0.22, 1, 0.36, 1];

const copy = {
  sent: {
    label: ["Special delivery", "Message received"],
    title: ["Thank", "you!"],
    sub: "You've got my attention.",
    text: "Your message has been received. Thanks for taking the time to reach out. I'm looking forward to hearing more about your ideas!",
    mark: "RECEIVED",
    first: { to: "/", text: "Back to home", hover: "Fly me home" },
  },
  empty: {
    label: ["Special delivery", "Nothing sent yet"],
    title: ["Hello", "there!"],
    sub: "The mailbox is empty.",
    text: "This is where your postcard lands after you send me a letter. Looks like you haven't written one yet, so why not start now?",
    mark: "AWAITING",
    first: { to: "/contact", text: "Write me a letter", hover: "Grab a pen" },
  },
};

function Title({ words, delay }) {
  let index = 0;
  return (
    <h1 className="ty-title" aria-label={words.join(" ")}>
      {words.map((word, w) => (
        <span key={word} className={`ty-word ty-word-${w}`} aria-hidden="true">
          {word.split("").map((char) => {
            const i = index++;
            return (
              <span key={i} className="ty-mask">
                <motion.span
                  className="ty-char"
                  initial={{ y: "110%", rotate: i % 2 ? 10 : -10 }}
                  animate={{ y: "0%", rotate: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 18, delay: delay + i * 0.05 }}
                >
                  {char}
                </motion.span>
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}

function Rise({ children, delay, className }) {
  return (
    <span className={`ty-rise ${className || ""}`}>
      <motion.span initial={{ y: "105%" }} animate={{ y: 0 }} transition={{ duration: 0.8, delay, ease }}>
        {children}
      </motion.span>
    </span>
  );
}

function ThankYou() {
  const lenis = useSmoothScroll();
  const { state } = useLocation();
  const sent = !!state?.sent;
  const words = sent ? copy.sent : copy.empty;
  const start = sent ? 0.9 : 0.3;
  const [open, setOpen] = useState(false);

  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const rotateX = useSpring(tiltX, { stiffness: 80, damping: 15 });
  const rotateY = useSpring(tiltY, { stiffness: 80, damping: 15 });

  useEffect(() => {
    const timer = setTimeout(() => setOpen(true), start * 1000);
    return () => clearTimeout(timer);
  }, [start]);

  const tilt = (e) => {
    if (e.pointerType !== "mouse") return;
    tiltX.set((e.clientY / window.innerHeight - 0.5) * -5);
    tiltY.set((e.clientX / window.innerWidth - 0.5) * 6);
  };

  const card = start + 1.3;
  const inside = card + 0.6;

  return (
    <main className="ty" onPointerMove={tilt}>
      <Curtain still={sent} />
      <Navbar lenis={lenis} />

      {sent && (
        <motion.span
          className="ty-bloom"
          aria-hidden="true"
          initial={{ scale: 9, rotate: 0 }}
          animate={{ scale: 0, rotate: 140 }}
          transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
        >
          <Shape kind="flower" color="var(--milkshake)" className="ty-bloom-shape" />
        </motion.span>
      )}

      <Title words={words.title} delay={card + 0.2} />

      <div className="ty-stage">
        <motion.div
          className="ty-envelope"
          aria-hidden="true"
          initial={{ y: 40, rotate: -4, opacity: 0 }}
          animate={{
            y: [40, 0, 0, 260],
            rotate: [-4, 0, 0, 6],
            opacity: [0, 1, 1, 0],
          }}
          transition={{ duration: card + 0.3, times: [0, 0.25, 0.8, 1], ease: "easeInOut" }}
        >
          <Envelope open={open} />
        </motion.div>

        <motion.div className="ty-tilt" style={{ rotateX, rotateY }}>
          <motion.article
            className="postcard"
            initial={{ y: 30, scale: 0.4, rotate: -6, opacity: 0 }}
            animate={{ y: 0, scale: 1, rotate: 0, opacity: 1 }}
            transition={{
              default: { type: "spring", stiffness: 90, damping: 15, delay: card },
              opacity: { duration: 0.2, delay: card },
            }}
          >
            <div className="postcard-message">
              <Rise delay={inside} className="postcard-label">
                <span>{words.label[0]}</span>
                <span aria-hidden="true">/</span>
                <span>{words.label[1]}</span>
              </Rise>
              <Rise delay={inside + 0.1} className="postcard-sub">
                <span className="postcard-mark">{words.sub}</span>
              </Rise>
              <motion.p
                className="postcard-text"
                initial={{ clipPath: "inset(0 0 100% 0)", y: 16 }}
                animate={{ clipPath: "inset(0 0 0% 0)", y: 0 }}
                transition={{ duration: 0.9, delay: inside + 0.2, ease }}
              >
                {words.text}
              </motion.p>
              {sent && <Signature delay={inside + 0.6} />}
            </div>

            <span className="postcard-divider" aria-hidden="true" />

            <div className="postcard-address">
              <div className="postcard-corner">
                <InkStamp text={words.mark} delay={inside + 0.4} />
              </div>
              <motion.ul
                className="postcard-lines"
                initial="hidden"
                animate="shown"
                transition={{ delayChildren: inside + 0.3, staggerChildren: 0.12 }}
              >
                {[
                  ["From", sent && state.name ? state.name : "You"],
                  ["To", "Rawda Ehab"],
                  ["Where", "Egypt"],
                ].map(([key, value]) => (
                  <motion.li
                    key={key}
                    variants={{ hidden: { opacity: 0, x: 24 }, shown: { opacity: 1, x: 0 } }}
                    transition={{ duration: 0.6, ease }}
                  >
                    <span className="postcard-key">{key}</span>
                    <span className="postcard-value">{value}</span>
                  </motion.li>
                ))}
              </motion.ul>
              <span className="postcard-print" aria-hidden="true">
                Post card · printed with love by RAWDA · 2026
              </span>
            </div>
          </motion.article>
        </motion.div>
      </div>

      <motion.div
        className="ty-foot"
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, delay: inside + 0.5, ease }}
      >
        <PostButtons first={words.first} />
      </motion.div>
    </main>
  );
}

export default ThankYou;
