import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { layers, screens, swatches } from "../../data/campus";
import { Phone, ease } from "./bits";
import "./Final.css";

function Final({ onOpen }) {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start center", "end center"] });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setActive(Math.min(layers.length - 1, Math.max(0, Math.floor(v * layers.length))));
  });

  const [top, bottom] = layers[active].home;

  return (
    <section className="ux-final" id="final">
      <div className="ux-final-grid">
        <ol ref={ref}>
          {layers.map((layer, i) => (
            <li key={layer.name} className={i === active ? "is-on" : ""}>
              <h3>{layer.name}</h3>
              <p>{layer.text}</p>
            </li>
          ))}
        </ol>
        <div className="ux-final-phone">
          <Phone screen={screens.home} onClick={() => onOpen(screens.home)}>
            <motion.span
              className="ux-final-mark"
              initial={false}
              animate={{ top: `${top}%`, height: `${bottom - top}%` }}
              transition={{ duration: 0.7, ease }}
            />
          </Phone>
        </div>
      </div>
      <div className="ux-final-colors" aria-label="Colors taken from the home screen">
        {swatches.map(([hex, name]) => (
          <p key={hex} style={{ background: hex }}>
            {name}
            <span>{hex}</span>
          </p>
        ))}
      </div>
    </section>
  );
}

export default Final;
