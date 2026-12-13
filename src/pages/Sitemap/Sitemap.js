import { motion } from "framer-motion";
import { Link, useLocation } from "react-router-dom";
import Arrow from "../../components/Arrow/Arrow";
import Curtain from "../../components/Curtain/Curtain";
import Navbar from "../../components/Navbar/Navbar";
import sitemap from "../../data/sitemap";
import useSmoothScroll from "../../hooks/useSmoothScroll";
import Footer from "../../sections/Footer/Footer";
import "./Sitemap.css";

const ease = [0.22, 1, 0.36, 1];
const rows = Math.ceil(sitemap.length / 2);

function Row({ page, index }) {
  const { pathname } = useLocation();
  const here = page.path === pathname;
  const linked = page.path && !here;
  const delay = 0.5 + (index % rows) * 0.06 + (index >= rows ? 0.12 : 0);

  const inside = (
    <>
      <span className="map-num">
        <motion.span
          initial={{ y: "110%" }}
          animate={{ y: 0 }}
          transition={{ duration: 0.6, delay: delay + 0.1, ease }}
        >
          {String(index + 1).padStart(2, "0")}
        </motion.span>
      </span>
      <span className="map-name">
        <motion.span
          className="map-roll"
          initial={{ y: "110%" }}
          animate={{ y: 0 }}
          transition={{ duration: 0.8, delay: delay + 0.15, ease }}
        >
          <span>{page.name}</span>
          {linked && <span aria-hidden="true">{page.name}</span>}
        </motion.span>
      </span>
      <motion.span
        className="map-end"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: delay + 0.45 }}
      >
        {page.note && <span className="map-note">{page.note}</span>}
        {linked && <Arrow />}
      </motion.span>
    </>
  );

  return (
    <li className="map-item">
      <motion.span
        className="map-line"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1, delay, ease }}
        aria-hidden="true"
      />
      {linked ? (
        <Link to={page.path} className="map-row">
          {inside}
        </Link>
      ) : (
        <div className={here ? "map-row is-here" : "map-row is-state"} aria-current={here ? "page" : undefined}>
          {inside}
        </div>
      )}
    </li>
  );
}

function Sitemap() {
  const lenis = useSmoothScroll();

  return (
    <main id="sitemap-page">
      <Curtain />
      <Navbar lenis={lenis} />
      <section className="map">
        <h1 className="map-title" aria-label="Every page, in one place.">
          {["Every", "page,"].map((word, i) => (
            <span key={word} className="map-word" aria-hidden="true">
              <motion.span
                initial={{ y: "105%" }}
                animate={{ y: 0 }}
                transition={{ duration: 0.9, delay: 0.4 + i * 0.1, ease }}
              >
                {word}
              </motion.span>
            </span>
          ))}
          <span className="map-script" aria-hidden="true">
            <motion.span
              initial={{ y: "110%" }}
              animate={{ y: 0 }}
              transition={{ duration: 0.9, delay: 0.65, ease }}
            >
              in one place.
            </motion.span>
          </span>
        </h1>
        <nav aria-label="Sitemap">
          <ol className="map-list" style={{ "--rows": rows }}>
            {sitemap.map((page, i) => (
              <Row key={page.name} page={page} index={i} />
            ))}
          </ol>
        </nav>
      </section>
      <Footer />
    </main>
  );
}

export default Sitemap;
