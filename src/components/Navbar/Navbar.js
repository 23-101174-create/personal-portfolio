import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Button from "../Button/Button";
import Logo from "../Logo/Logo";
import "./Navbar.css";

const links = ["Work", "About", "Services", "Resume", "Contact"];
const ease = [0.76, 0, 0.24, 1];

function Navbar({ delay = 0 }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <>
      <motion.nav
        className="navbar"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        <Logo />

        <ul className="navbar-links">
          {links.map((link, i) => (
            <li key={link}>
              <a href={`#${link.toLowerCase()}`}>
                <span className="navbar-number">0{i + 1}</span>
                {link}
              </a>
            </li>
          ))}
        </ul>

        <Button className="navbar-talk" text="Let's talk ↗" href="#contact" />

        <button
          className={open ? "burger burger-open" : "burger"}
          onClick={() => setOpen(!open)}
          aria-label="Menu"
        >
          <span />
          <span />
        </button>
      </motion.nav>

      <AnimatePresence>
        {open && (
          <motion.div
            className="menu"
            initial={{ clipPath: "circle(0% at 100% 0%)" }}
            animate={{ clipPath: "circle(150% at 100% 0%)" }}
            exit={{ clipPath: "circle(0% at 100% 0%)" }}
            transition={{ duration: 0.7, ease }}
          >
            <ul className="menu-links">
              {links.map((link, i) => (
                <motion.li
                  key={link}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 + i * 0.07 }}
                >
                  <a href={`#${link.toLowerCase()}`} onClick={() => setOpen(false)}>
                    <span className="menu-number">0{i + 1}</span>
                    {link}
                  </a>
                </motion.li>
              ))}
            </ul>

            <Button
              text="Let's talk ↗"
              href="#contact"
              onClick={() => setOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Navbar;
