import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import Logo from "../Logo/Logo";
import profile from "../../data/profile";
import "./Navbar.css";

const links = ["Home", "About", "Projects", "Work", "Services", "Archive", "Contact"];
const pages = {
  about: { path: "/about", top: "about-me" },
  projects: { path: "/projects", top: "all-projects" },
};

const pathOf = (id) => (pages[id] ? pages[id].path : `/#${id}`);

function Navbar({ lenis }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!lenis.current) return;
    if (open) lenis.current.stop();
    else lenis.current.start();
  }, [open, lenis]);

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
        className={open ? "nav nav-open" : "nav"}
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
          <span />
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
                    initial={{ y: "110%", rotate: 6 }}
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
