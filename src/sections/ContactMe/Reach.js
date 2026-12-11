import { useState } from "react";
import { AnimatePresence, motion, useSpring } from "framer-motion";
import { FaBehance, FaGithub, FaLinkedin, FaYoutube } from "react-icons/fa6";
import profile from "../../data/profile";
import Arrow from "../../components/Arrow/Arrow";
import "./Reach.css";

const looks = {
  Behance: { Icon: FaBehance, color: "var(--smoothie)", ink: "var(--sorbet)", note: "my design work" },
  LinkedIn: { Icon: FaLinkedin, color: "var(--cream)", ink: "var(--bg)", note: "let's connect" },
  GitHub: { Icon: FaGithub, color: "var(--sorbet)", ink: "var(--bg)", note: "my code" },
  YouTube: { Icon: FaYoutube, color: "var(--milkshake)", ink: "var(--bg)", note: "watch me make" },
};
const ease = [0.22, 1, 0.36, 1];

function Email({ email }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="reach-email-row">
      <a className="reach-email" href={`mailto:${email}`}>
        {email.split("").map((char, i) => (
          <span key={i} style={{ "--i": i }}>
            {char}
          </span>
        ))}
      </a>
      <button type="button" className="reach-copy" onClick={copy}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={copied ? "done" : "copy"}
            initial={{ y: "100%", rotate: 8 }}
            animate={{ y: 0, rotate: 0 }}
            exit={{ y: "-100%", rotate: -8 }}
            transition={{ duration: 0.3 }}
          >
            {copied ? "Copied! ✓" : "Copy email"}
          </motion.span>
        </AnimatePresence>
      </button>
      <span className="sr-only" role="status">
        {copied ? "Email copied" : ""}
      </span>
    </div>
  );
}

function SocialStamp({ social, index }) {
  const look = looks[social.name];
  const rotateX = useSpring(0, { stiffness: 150, damping: 12 });
  const rotateY = useSpring(0, { stiffness: 150, damping: 12 });
  const Icon = look.Icon;

  const move = (e) => {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    rotateY.set(((e.clientX - box.left) / box.width - 0.5) * 24);
    rotateX.set(((e.clientY - box.top) / box.height - 0.5) * -24);
  };

  const reset = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.li
      variants={{
        hidden: { y: 140, rotate: index % 2 ? 14 : -14, opacity: 0 },
        shown: { y: 0, rotate: index % 2 ? 3 : -3, opacity: 1 },
      }}
      transition={{ type: "spring", bounce: 0.35, duration: 1, delay: index * 0.1 }}
    >
      <motion.a
        className="social"
        href={social.url}
        target="_blank"
        rel="noreferrer"
        style={{ "--tone": look.color, "--ink": look.ink, rotateX, rotateY, transformPerspective: 700 }}
        onPointerMove={move}
        onPointerLeave={reset}
      >
        <span className="social-inner">
          <span className="social-top">
            <span className="social-num">0{index + 1}</span>
            <span className="social-arrow" aria-hidden="true">
              <span>
                <Arrow dir="up-right" />
              </span>
              <span>
                <Arrow dir="up-right" />
              </span>
            </span>
          </span>
          <Icon className="social-icon" aria-hidden="true" />
          <span className="social-name">
            <span>{social.name}</span>
            <span aria-hidden="true">{social.name}</span>
          </span>
          <span className="social-note">{look.note}</span>
        </span>
      </motion.a>
    </motion.li>
  );
}

function Reach() {
  const socials = profile.socials.filter((social) => social.url && looks[social.name]);

  return (
    <section className="reach" aria-labelledby="reach-title">
      <motion.div
        className="reach-head"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.5 }}
      >
        <h2 id="reach-title" className="reach-title">
          {["Or", "find", "me", "here."].map((word, i) => (
            <span key={word} className="reach-mask">
              <motion.span
                variants={{ hidden: { y: "110%" }, shown: { y: 0 } }}
                transition={{ duration: 0.8, delay: i * 0.08, ease }}
              >
                {word}
              </motion.span>
            </span>
          ))}
        </h2>
        <motion.p
          className="reach-place"
          variants={{ hidden: { scale: 0, rotate: -20 }, shown: { scale: 1, rotate: -4 } }}
          transition={{ type: "spring", bounce: 0.5, delay: 0.4 }}
        >
          <span aria-hidden="true">✦</span> Based in Egypt
        </motion.p>
      </motion.div>

      {profile.email && <Email email={profile.email} />}

      {socials.length > 0 && (
        <motion.ul
          className="socials"
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.3 }}
        >
          {socials.map((social, i) => (
            <SocialStamp key={social.name} social={social} index={i} />
          ))}
        </motion.ul>
      )}
    </section>
  );
}

export default Reach;
