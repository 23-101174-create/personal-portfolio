import { useState } from "react";
import { motion } from "framer-motion";
import { personas } from "../../data/campus";
import "./Personas.css";

function List({ title, items }) {
  return (
    <div>
      <h4>{title}</h4>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function Card({ persona }) {
  const [turned, setTurned] = useState(false);

  return (
    <div className="ux-lanyard">
      <motion.div
        initial={{ y: -300 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 50, damping: 9 }}
      >
        <div className="ux-swing">
          <div className="ux-strap">
            <span>CampusConnect CampusConnect CampusConnect</span>
          </div>
          <div className="ux-hook" />
          <div className={turned ? "ux-badge is-turned" : "ux-badge"} onClick={() => setTurned(!turned)}>
            <div className="ux-badge-face">
              <div className="ux-badge-top">
                <img src={persona.photo} alt={persona.name} />
              </div>
              <h3>{persona.name}</h3>
              <p className="ux-badge-type">{persona.type}</p>
              <dl>
                {persona.facts.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <blockquote>“{persona.quote}”</blockquote>
            </div>
            <div className="ux-badge-face is-back">
              <p>{persona.about}</p>
              <List title="Goals" items={persona.goals} />
              <List title="Frustrations" items={persona.pains} />
              <List title="Needs" items={persona.needs} />
            </div>
            <button type="button">{turned ? "Back to the photo" : "Turn the card"}</button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function Personas() {
  return (
    <section className="ux-personas" id="personas">
      <h2 className="ux-personas-title">Three students I designed for</h2>
      <div className="ux-personas-row">
        {personas.map((persona) => (
          <Card key={persona.name} persona={persona} />
        ))}
      </div>
    </section>
  );
}

export default Personas;
