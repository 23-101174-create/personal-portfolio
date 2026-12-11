import { useState } from "react";
import { motion } from "framer-motion";
import ChapterTitle from "./ChapterTitle";
import "./Identity.css";

const ease = [0.22, 1, 0.36, 1];

const isLight = (hex) => {
  const value = parseInt(hex.slice(1), 16);
  const r = value >> 16;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return (r * 299 + g * 587 + b * 114) / 1000 > 170;
};

function Swatch({ hex, i }) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard?.writeText(hex);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <motion.li
      style={{ "--swatch": hex, color: isLight(hex) ? "var(--bg)" : "var(--sorbet)" }}
      variants={{
        hidden: { clipPath: "inset(0 0 100% 0 round 18px)", y: -40 },
        shown: { clipPath: "inset(0 0 0% 0 round 18px)", y: 0 },
      }}
      transition={{ type: "spring", bounce: 0.35, duration: 0.9, delay: i * 0.12 }}
    >
      <button type="button" onClick={copy} aria-label={`Copy ${hex}`}>
        <span className="swatch-hex">{copied ? "Copied!" : hex}</span>
        <span className="swatch-hint" aria-hidden="true">
          click to copy
        </span>
      </button>
    </motion.li>
  );
}

function Identity({ number, logo, info }) {
  return (
    <section id="identity" className="identity">
      <div className="case-chapter identity-inner">
        <ChapterTitle number={number} text="Identity" />
        {logo && (
          <motion.figure
            className="identity-logo"
            style={{ "--ratio": logo.width / logo.height }}
            initial="hidden"
            whileInView="shown"
            viewport={{ once: true, amount: 0.3 }}
          >
            <motion.img
              src={logo.src}
              alt={logo.caption}
              width={logo.width}
              height={logo.height}
              variants={{
                hidden: { clipPath: "circle(0% at 50% 50%)", rotate: -8, scale: 0.9 },
                shown: { clipPath: "circle(75% at 50% 50%)", rotate: 0, scale: 1 },
              }}
              transition={{ duration: 1.3, ease }}
            />
            <figcaption>
              <b>{logo.caption}</b>
              {info.variations && <span>{info.variations}</span>}
            </figcaption>
          </motion.figure>
        )}
        {info.palette && (
          <motion.div
            className="identity-palette"
            initial="hidden"
            whileInView="shown"
            viewport={{ once: true, amount: 0.4 }}
          >
            <p className="identity-label">Colours</p>
            <ul>
              {info.palette.map((hex, i) => (
                <Swatch key={hex} hex={hex} i={i} />
              ))}
            </ul>
          </motion.div>
        )}
        {info.font && (
          <motion.div
            className="identity-type"
            initial="hidden"
            whileInView="shown"
            viewport={{ once: true, amount: 0.3 }}
          >
            <p className="identity-label">Logo font</p>
            <p className="identity-font">
              {info.font.split(" ").map((word, w) => (
                <span key={w} className="identity-word">
                  {word.split("").map((letter, i) => (
                    <motion.span
                      key={i}
                      variants={{
                        hidden: { y: 40, rotate: 12, opacity: 0 },
                        shown: { y: 0, rotate: 0, opacity: 1 },
                      }}
                      transition={{ type: "spring", bounce: 0.5, duration: 0.7, delay: (w * 6 + i) * 0.03 }}
                    >
                      {letter}
                    </motion.span>
                  ))}
                </span>
              ))}
            </p>
            {info.type && (
              <motion.img
                src={info.type.src}
                alt={`${info.font} type specimen`}
                width={info.type.width}
                height={info.type.height}
                variants={{
                  hidden: { clipPath: "inset(0 100% 0 0)" },
                  shown: { clipPath: "inset(0 0% 0 0)" },
                }}
                transition={{ duration: 1.1, delay: 0.4, ease: [0.76, 0, 0.24, 1] }}
              />
            )}
          </motion.div>
        )}
      </div>
    </section>
  );
}

export default Identity;
