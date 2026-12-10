import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaBehance, FaGithub, FaLinkedin, FaYoutube } from "react-icons/fa6";
import Pit from "../../components/Pit/Pit";
import Shape from "../../components/Shape/Shape";
import Logo from "../../components/Logo/Logo";
import profile from "../../data/profile";
import "./Footer.css";

const icons = {
  GitHub: <FaGithub />,
  LinkedIn: <FaLinkedin />,
  Behance: <FaBehance />,
  YouTube: <FaYoutube />,
};
const links = ["Home", "About", "Projects", "Work", "Services", "Contact"];
const words = ["Design", "Code", "UI/UX", "Ideas", "Brand", "3D", "Web", "Play"];
const sizes = [14, 12, 15, 12.5, 15.5, 11.5, 13.5, 13];
const limit = 110;

const flower = (i, x, y) => ({
  key: `flower-${i}`,
  x,
  y,
  className: "footer-drop",
  style: { width: `max(${sizes[i % 8] * 6}px, ${sizes[i % 8]}vw)` },
  content: (
    <Shape kind="flower" color="var(--pink)" className="footer-flower">
      <span style={{ rotate: `${((i * 47) % 70) - 35}deg` }}>{words[i % 8]}</span>
    </Shape>
  ),
});

function Footer() {
  const home = useLocation().pathname === "/";
  const navigate = useNavigate();
  const ref = useRef(null);
  const last = useRef({ x: 0, y: 0, time: 0 });
  const [flowers, setFlowers] = useState(() => Array.from({ length: 10 }, (_, i) => flower(i)));

  const drop = (e) => {
    if (e.type === "pointerdown" && e.target.closest("a, .pit-item")) return;
    const box = ref.current.getBoundingClientRect();
    const x = e.clientX - box.left;
    const y = e.clientY - box.top;
    last.current = { x, y, time: e.timeStamp };
    setFlowers((list) => (list.length >= limit ? list : [...list, flower(list.length, x, y)]));
  };

  const trail = (e) => {
    if (e.pointerType !== "mouse") return;
    const box = ref.current.getBoundingClientRect();
    const moved = Math.hypot(e.clientX - box.left - last.current.x, e.clientY - box.top - last.current.y);
    if (moved > 90 && e.timeStamp - last.current.time > 70) drop(e);
  };

  return (
    <footer className="footer" ref={ref} onPointerDown={drop} onPointerMove={trail}>
      <div className="footer-top">
        <motion.a
          href={profile.email ? `mailto:${profile.email}` : home ? "#contact" : "/#contact"}
          onClick={(e) => {
            if (profile.email || home) return;
            e.preventDefault();
            navigate("/#contact");
          }}
          className="footer-big"
          initial={{ y: "100%" }}
          whileInView={{ y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          {profile.email || <Logo />}
        </motion.a>

        <div className="footer-socials">
          {profile.socials
            .filter((social) => social.url)
            .map((social) => (
              <a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noreferrer"
                aria-label={social.name}
              >
                {icons[social.name]}
              </a>
            ))}
        </div>
      </div>

      <nav className="footer-links">
        {links.map((link) => {
          const id = link.toLowerCase();
          if (id === "about" || id === "projects")
            return (
              <Link key={link} to={`/${id}`}>
                {link}
              </Link>
            );
          if (home)
            return (
              <a key={link} href={`#${id}`}>
                {link}
              </a>
            );
          return (
            <Link key={link} to={`/#${id}`}>
              {link}
            </Link>
          );
        })}
      </nav>

      <Pit className="footer-pit" items={flowers} round />

      <div className="footer-bottom">
        <span>© 2026 Rawda Ehab</span>
        <span className="footer-hint">move your mouse to make it bloom</span>
        <a href={home ? "#home" : "#root"}>
          back to top <span>↑</span>
        </a>
      </div>
    </footer>
  );
}

export default Footer;
