import { useRef, useState } from "react";
import { AnimatePresence, motion, useSpring } from "framer-motion";
import Shape from "../../components/Shape/Shape";
import projects from "../../data/projects";
import "./Interests.css";

const pick = (alt) => projects.find((project) => project.alt === alt);

const interests = [
  { name: "UI/UX Design", note: "Screens that feel easy and look good", project: pick("Leo game") },
  { name: "Visual Identity", note: "Logos, colours and the little details", project: pick("El Gouna cap") },
  { name: "Creative Web Design", note: "Websites with personality", project: pick("Egypt Wonders Tours") },
  {
    name: "Front-End Development",
    note: "Turning designs into real code",
    project: pick("Grills and Casseroles"),
  },
  { name: "UX Research", note: "Listening before designing", project: pick("Book your trip") },
  { name: "Digital Experiences", note: "Things people enjoy using", project: pick("TV home screen") },
];

function Interests() {
  const ref = useRef(null);
  const [active, setActive] = useState(null);
  const x = useSpring(0, { stiffness: 260, damping: 26 });
  const y = useSpring(0, { stiffness: 260, damping: 26 });

  const follow = (e) => {
    const box = ref.current.getBoundingClientRect();
    x.set(e.clientX - box.left);
    y.set(e.clientY - box.top);
  };

  return (
    <section className="interests" ref={ref} onPointerMove={follow} onPointerLeave={() => setActive(null)}>
      <div className="interests-head">
        <h2>Things I'm drawn to.</h2>
        <motion.div
          className="interests-spark"
          initial={{ rotate: -180, scale: 0 }}
          whileInView={{ rotate: 0, scale: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", bounce: 0.5, duration: 1.2 }}
        >
          <Shape kind="spark" color="var(--smoothie)" />
        </motion.div>
      </div>

      <ul className="interests-list">
        {interests.map((item, i) => (
          <motion.li
            key={item.name}
            className={active === i ? "interests-item interests-on" : "interests-item"}
            onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
            initial={{ x: i % 2 ? 160 : -160, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="interests-name">{item.name}</span>
            <span className="interests-note">{item.note}</span>
            <img className="interests-thumb" src={item.project.src} alt={item.project.alt} loading="lazy" />
          </motion.li>
        ))}
      </ul>

      <AnimatePresence>
        {active !== null && (
          <motion.figure
            key={active}
            className="interests-float"
            style={{ x, y }}
            initial={{ scale: 0.4, opacity: 0, rotate: -10 }}
            animate={{ scale: 1, opacity: 1, rotate: active % 2 ? 5 : -5 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ type: "spring", bounce: 0.35, duration: 0.5 }}
            aria-hidden="true"
          >
            <img src={interests[active].project.src} alt="" />
            <figcaption>{interests[active].project.alt}</figcaption>
          </motion.figure>
        )}
      </AnimatePresence>
    </section>
  );
}

export default Interests;
