import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Arrow from "../../components/Arrow/Arrow";
import Magnet from "../../components/Magnet/Magnet";
import Pill from "../../components/Pill/Pill";

const ease = [0.22, 1, 0.36, 1];

function Line({ children, delay = 0, className = "", show }) {
  const when = show === undefined ? { whileInView: "up" } : { animate: show ? "up" : "down" };

  return (
    <motion.span
      className={`sv-line ${className}`}
      initial="down"
      {...when}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
    >
      <motion.span variants={{ down: { y: "110%" }, up: { y: 0 } }} transition={{ duration: 1, delay, ease }}>
        {children}
      </motion.span>
    </motion.span>
  );
}

export function Hello() {
  return (
    <header className="sv-hello">
      <div className="sv-board">
        <h1 aria-label="Good ideas take shape.">
          <Line delay={0.5}>Good ideas</Line>
          <Line delay={0.6}>take</Line>
          <Line delay={0.7} className="is-pink">
            shape.
          </Line>
        </h1>
        <p>
          I mix design, technology and a lot of trying things out to turn ideas into screens, brands, websites
          and 3D objects.
        </p>
      </div>
    </header>
  );
}

export function Info({ service, number, show }) {
  return (
    <div className="sv-info">
      <h2 aria-label={service.name}>
        {service.title.map((line, i) => (
          <Line key={line} delay={i * 0.08} show={show}>
            {line}
            {i === service.title.length - 1 && <sup aria-hidden="true">{number}</sup>}
          </Line>
        ))}
      </h2>
      <div className="sv-copy">
        <p>{service.text}</p>
        <ul className="sv-list">
          {service.list.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        {service.related.length > 0 && (
          <ul className="sv-related" aria-label="Related projects">
            {service.related.map((project) => (
              <li key={project.title}>
                <Link to={project.to}>
                  <span className="sv-roll">
                    <span>{project.title}</span>
                    <span aria-hidden="true">{project.title}</span>
                  </span>
                  <Arrow dir="up-right" />
                </Link>
              </li>
            ))}
          </ul>
        )}
        {service.work && (
          <Magnet strength={0.2}>
            <Pill text={service.work.text} to={service.work.to} href={service.work.href} arrow="up-right" />
          </Magnet>
        )}
      </div>
    </div>
  );
}

export default Line;
