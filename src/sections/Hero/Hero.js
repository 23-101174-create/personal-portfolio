import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Liquid from "../../components/Liquid/Liquid";
import Logo from "../../components/Logo/Logo";
import Shape from "../../components/Shape/Shape";
import projects from "../../data/projects";
import "./Hero.css";

const images = projects.filter((project) => project.place === "hero");
const duration = 4200;
const smooth = [0.65, 0, 0.35, 1];

function Sticker({ className, delay, href, children }) {
  const Tag = href ? motion.a : motion.div;
  return (
    <Tag
      href={href}
      className={`hero-sticker ${className}`}
      initial={{ scale: 0, rotate: -25 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", bounce: 0.35, duration: 1, delay }}
    >
      <div className="hero-float">{children}</div>
    </Tag>
  );
}

function Hero() {
  const [index, setIndex] = useState(0);
  const [brand, setBrand] = useState(true);
  const [shows, setShows] = useState(0);
  const thumbsRef = useRef(null);

  useEffect(() => {
    const row = thumbsRef.current;
    const thumb = row?.children[index];
    if (!thumb || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({
      left: thumb.offsetLeft - row.clientWidth / 2 + thumb.offsetWidth / 2,
      behavior: "smooth",
    });
  }, [index]);

  useEffect(() => {
    if (!brand) return;
    const timer = setTimeout(
      () => {
        setBrand(false);
        setShows((count) => count + 1);
      },
      shows ? 1900 : 3000,
    );
    return () => clearTimeout(timer);
  }, [brand, shows]);

  useEffect(() => {
    if (brand) return;
    const timer = setTimeout(() => {
      const next = (index + 1) % images.length;
      setIndex(next);
      if (next === 0) setBrand(true);
    }, duration);
    return () => clearTimeout(timer);
  }, [index, brand]);

  const pick = (i) => {
    setBrand(false);
    setIndex(i);
  };

  return (
    <section id="home" className="hero">
      <div className="hero-frame">
        <motion.div
          className="hero-media"
          initial={{ filter: "blur(30px)", scale: 1.05 }}
          animate={{ filter: "blur(0px)", scale: 1 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <Liquid images={images} index={index} />
        </motion.div>

        <motion.div
          className="hero-shade"
          animate={{ opacity: brand ? 1 : 0 }}
          transition={{ duration: 1, ease: smooth }}
        />

        <AnimatePresence>
          {brand && (
            <motion.div
              key={shows}
              className="hero-mark"
              initial={shows ? { opacity: 0, scale: 0.85 } : { opacity: 1, scale: 1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6, filter: "blur(10px)" }}
              transition={{ duration: 1.1, ease: smooth }}
            >
              <Logo reveal={shows === 0} delay={0.35} />
            </motion.div>
          )}
        </AnimatePresence>

        <Sticker className="hero-badge" delay={0.5}>
          <Shape kind="burst" color="var(--pink)" />
          <svg className="hero-badge-text" viewBox="0 0 200 200" aria-label="Creative designer & developer">
            <defs>
              <path id="hero-circle" d="M100,100 m-60,0 a60,60 0 1,1 120,0 a60,60 0 1,1 -120,0" />
            </defs>
            <text>
              <textPath href="#hero-circle" textLength="372" lengthAdjust="spacing">
                CREATIVE DESIGNER & DEVELOPER ✦
              </textPath>
            </text>
          </svg>
          <Shape kind="sparkle" color="var(--bg)" className="hero-badge-star" />
        </Sticker>

        <Sticker className="hero-place" delay={0.65}>
          <Shape kind="star" color="var(--blue)" outline="var(--cream)">
            <span className="hero-label">
              based in
              <br />
              Egypt
            </span>
          </Shape>
        </Sticker>

        <Sticker className="hero-code" delay={0.8}>
          <Shape kind="soft" color="var(--lavender)">
            <span className="hero-label">
              design
              <br />
              meets code
            </span>
          </Shape>
        </Sticker>

        <Sticker className="hero-work" delay={0.95} href="#work">
          <Shape kind="spark" color="var(--cream)">
            <span className="hero-label">
              selected
              <br />
              work
            </span>
          </Shape>
        </Sticker>

        <Sticker className="hero-create" delay={1.1} href="#contact">
          <Shape kind="flower" color="var(--pink)" outline="var(--cream)">
            <span className="hero-label">
              let's
              <br />
              create
            </span>
          </Shape>
        </Sticker>

        <div className="hero-thumbs" ref={thumbsRef}>
          {images.map((image, i) => (
            <motion.button
              key={image.alt}
              className={i === index ? "hero-thumb hero-thumb-active" : "hero-thumb"}
              onClick={() => pick(i)}
              onMouseEnter={() => pick(i)}
              aria-label={`Show ${image.alt}`}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.9 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
            >
              <img src={image.src} alt="" draggable="false" />
              {i === index && !brand && (
                <span key={index} className="hero-progress" style={{ animationDuration: `${duration}ms` }} />
              )}
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Hero;
