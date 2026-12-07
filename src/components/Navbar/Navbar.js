import { motion } from "framer-motion";
import Button from "../Button/Button";
import Logo from "../Logo/Logo";
import "./Navbar.css";

const links = ["Work", "About", "Services", "Resume", "Contact"];

function Navbar({ delay = 0 }) {
  return (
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

      <Button text="Let's talk ↗" href="#contact" />
    </motion.nav>
  );
}

export default Navbar;
