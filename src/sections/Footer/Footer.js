import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import { FaBehance, FaGithub, FaLinkedin, FaYoutube } from "react-icons/fa6";
import Wordmark from "../../components/Wordmark/Wordmark";
import profile from "../../data/profile";
import Arrow from "../../components/Arrow/Arrow";
import "./Footer.css";

const icons = {
  GitHub: FaGithub,
  LinkedIn: FaLinkedin,
  Behance: FaBehance,
  YouTube: FaYoutube,
};
const pages = {
  about: "/about",
  projects: "/projects",
  services: "/services",
  gallery: "/gallery",
  categories: "/categories",
  "ux study": "/ux-case-study",
  resume: "/resume",
  contact: "/contact",
  sitemap: "/sitemap",
};
const links = [
  "Home",
  "About",
  "Projects",
  "Categories",
  "Gallery",
  "UX Study",
  "Work",
  "Services",
  "Resume",
  "Contact",
  "Sitemap",
];
const ease = [0.22, 1, 0.36, 1];

function Column({ title, index, children }) {
  return (
    <motion.div
      className="footer-col"
      variants={{ hidden: { y: 40, opacity: 0 }, shown: { y: 0, opacity: 1 } }}
      transition={{ duration: 0.8, delay: index * 0.1, ease }}
    >
      <h2 className="footer-col-title">{title}</h2>
      {children}
    </motion.div>
  );
}

function Swap({ text }) {
  return (
    <span className="footer-swap">
      <span>{text}</span>
      <span aria-hidden="true">{text}</span>
    </span>
  );
}

function Footer() {
  const home = useLocation().pathname === "/";

  const linkTo = (link) => {
    const id = link.toLowerCase();
    if (pages[id]) return <Link to={pages[id]}>{<Swap text={link} />}</Link>;
    if (id === "home") return <Link to="/">{<Swap text={link} />}</Link>;
    if (home) return <a href={`#${id}`}>{<Swap text={link} />}</a>;
    return <Link to={`/#${id}`}>{<Swap text={link} />}</Link>;
  };

  return (
    <footer className="footer">
      <motion.div
        className="footer-top"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.3 }}
      >
        <Column title="Say hello" index={0}>
          <a className="footer-email" href={`mailto:${profile.email}`}>
            <Swap text={profile.email} />
          </a>
          <p className="footer-note">Based in Egypt, working with people anywhere.</p>
        </Column>

        <Column title="Menu" index={1}>
          <nav className="footer-links" aria-label="Footer">
            {links.map((link) => (
              <span key={link}>{linkTo(link)}</span>
            ))}
          </nav>
        </Column>

        <Column title="Follow" index={2}>
          <div className="footer-socials">
            {profile.socials
              .filter((social) => social.url)
              .map((social) => {
                const Icon = icons[social.name];
                return (
                  <a key={social.name} href={social.url} target="_blank" rel="noreferrer">
                    <Icon aria-hidden="true" />
                    <Swap text={social.name} />
                  </a>
                );
              })}
          </div>
        </Column>
      </motion.div>

      <Wordmark />

      <div className="footer-bottom">
        <span>© 2026 Rawda Ehab</span>
        <a href={home ? "#home" : "#root"} className="footer-up">
          back to top{" "}
          <span aria-hidden="true">
            <Arrow dir="up" />
          </span>
        </a>
      </div>
    </footer>
  );
}

export default Footer;
