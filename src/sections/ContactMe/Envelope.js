import { motion } from "framer-motion";
import "./Envelope.css";

export function Back() {
  return <span className="env-back" />;
}

export function Front() {
  return (
    <span className="env-front">
      <svg viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true">
        <path className="env-pocket" d="M0 2 L80 58 L160 2 L160 100 L0 100 Z" />
        <path className="env-fold" d="M0 100 L66 50 M160 100 L94 50" />
      </svg>
      <span className="env-to">to Rawda</span>
    </span>
  );
}

export function Flap(props) {
  return (
    <motion.span className="env-flap" {...props}>
      <svg viewBox="0 0 160 62" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0 L160 0 L86 58 Q80 62 74 58 Z" />
      </svg>
    </motion.span>
  );
}

export function Seal({ left, right }) {
  return (
    <span className="env-seal" aria-hidden="true">
      <motion.span className="env-seal-half env-seal-left" style={left}>
        <span>R</span>
      </motion.span>
      <motion.span className="env-seal-half env-seal-right" style={right}>
        <span>R</span>
      </motion.span>
    </span>
  );
}

function Envelope({ open, letter, className = "" }) {
  return (
    <span className={`env ${className}`}>
      <Back />
      <Flap
        initial={false}
        animate={{ rotateX: open ? -180 : 0, zIndex: open ? 1 : 4 }}
        transition={{
          rotateX: { duration: 0.7, delay: open ? 0.45 : 0.5, ease: [0.65, 0, 0.35, 1] },
          zIndex: { duration: 0, delay: open ? 0.8 : 0.75 },
        }}
        style={{ transformPerspective: 900 }}
      />
      {letter && (
        <motion.span
          className="env-letter"
          initial={false}
          animate={{ y: open ? "-48%" : "0%" }}
          transition={{ duration: 0.8, delay: open ? 1 : 0, ease: [0.22, 1, 0.36, 1] }}
        >
          {letter}
        </motion.span>
      )}
      <Front />
      <motion.span
        className="env-seal-wrap"
        initial={false}
        animate={{ scale: open ? 0 : 1, rotate: open ? 40 : 0 }}
        transition={{ type: "spring", bounce: 0.5, duration: 0.6, delay: open ? 0 : 1.1 }}
      >
        <Seal />
      </motion.span>
    </span>
  );
}

export default Envelope;
