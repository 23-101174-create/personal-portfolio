import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import Logo from "../Logo/Logo";
import profile from "../../data/profile";
import "./Navbar.css";

const links = [
  "Home",
  "About",
  "Services",
  "Projects",
  "Gallery",
  "VR Museum",
  "Categories",
  "UX Study",
  "Resume",
  "Contact",
  "Sitemap",
  "Blog",
];
const pages = {
  about: { path: "/about", top: "about-me" },
  services: { path: "/services", top: "services-page" },
  projects: { path: "/projects", top: "all-projects" },
  gallery: { path: "/gallery", top: "project-gallery" },
  "vr museum": { path: "/vr", top: "vr-museum" },
  categories: { path: "/categories", top: "categories-page" },
  "ux study": { path: "/ux-case-study", top: "ux-case-study" },
  resume: { path: "/resume", top: "resume-page" },
  contact: { path: "/contact", top: "contact-me" },
  sitemap: { path: "/sitemap", top: "sitemap-page" },
  blog: { path: "/blog", top: "not-found" },
};

const pathOf = (id) => (pages[id] ? pages[id].path : `/#${id}`);

function Navbar({ lenis }) {
  const [open, setOpen] = useState(false);
  const [light, setLight] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!lenis.current) return;
    if (open) lenis.current.stop();
    else lenis.current.start();
  }, [open, lenis]);

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const nav = document.querySelector(".nav");
      if (!nav) return;
      const under = document
        .elementsFromPoint(40, 40)
        .find((node) => !nav.contains(node) && !node.closest(".menu"));
      let node = under;
      while (node && node !== document.body) {
        const color = getComputedStyle(node).backgroundColor;
        const rgb = color.match(/[\d.]+/g);
        if (rgb && (rgb.length < 4 || Number(rgb[3]) > 0.5)) {
          const [r, g, b] = rgb.map(Number);
          setLight((0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6);
          return;
        }
        node = node.parentElement;
      }
      setLight(false);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [pathname]);

  const go = (e, id) => {
    e.preventDefault();
    setOpen(false);
    const page = pages[id] ? pages[id].path : "/";
    if (page !== pathname) {
      navigate(pathOf(id));
      return;
    }
    const target = document.getElementById(pages[id] ? pages[id].top : id);
    if (lenis.current) lenis.current.scrollTo(target, { duration: 1.4 });
    else target.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <motion.nav
        className={`nav${open ? " nav-open" : ""}${light && !open ? " nav-light" : ""}`}
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <a href="/" className="nav-logo" aria-label="Home" onClick={(e) => go(e, "home")}>
          <Logo />
        </a>
        <button
          className={open ? "nav-menu nav-menu-open" : "nav-menu"}
          onClick={() => setOpen(!open)}
          aria-label="Menu"
          aria-expanded={open}
        >
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <defs>
              <path id="menu-ring" d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" />
            </defs>
            <g className="menu-spin">
              <g className="menu-boost">
                <text className="menu-ring">
                  <textPath href="#menu-ring" textLength="236" lengthAdjust="spacing">
                    {open ? "CLOSE ✦ CLOSE ✦ CLOSE ✦ " : "MENU ✦ MENU ✦ MENU ✦ MENU ✦ "}
                  </textPath>
                </text>
              </g>
            </g>
            <circle className="menu-core" cx="50" cy="50" r="13" />
            <path className="menu-cross" d="M44 44 L56 56 M56 44 L44 56" />
          </svg>
        </button>
      </motion.nav>

      <AnimatePresence>
        {open && (
          <motion.div
            className="menu"
            initial={{ clipPath: "circle(0% at 96% 4%)" }}
            animate={{ clipPath: "circle(150% at 96% 4%)" }}
            exit={{ clipPath: "circle(0% at 96% 4%)" }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          >
            <ul className="menu-links">
              {links.map((link, i) => (
                <li key={link}>
                  <motion.a
                    href={pathOf(link.toLowerCase())}
                    onClick={(e) => go(e, link.toLowerCase())}
                    initial={{ y: "135%", rotate: 6 }}
                    animate={{ y: 0, rotate: 0 }}
                    transition={{ duration: 0.7, delay: 0.25 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {link.toLowerCase()}
                  </motion.a>
                </li>
              ))}
            </ul>

            <motion.div
              className="menu-logo"
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <Logo />
            </motion.div>

            <div className="menu-foot">
              {profile.email && <a href={`mailto:${profile.email}`}>{profile.email}</a>}
              {profile.socials
                .filter((social) => social.url)
                .map((social) => (
                  <a key={social.name} href={social.url} target="_blank" rel="noreferrer">
                    {social.name}
                  </a>
                ))}
              <span>© 2026 Rawda Ehab</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Navbar;
