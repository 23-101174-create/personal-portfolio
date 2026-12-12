import { motion } from "framer-motion";
import { needs, problem } from "../../data/campus";
import "./Problem.css";

function Note({ title, text }) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      drag
      dragSnapToOrigin
    >
      <h3>{title}</h3>
      <p>{text}</p>
    </motion.li>
  );
}

function Problem() {
  return (
    <section className="ux-problem" id="problem">
      <div className="ux-problem-row">
        <h2>{problem.title}</h2>
        <p>{problem.text}</p>
      </div>
      <ul className="ux-notes">
        {problem.pains.map(([title, text]) => (
          <Note key={title} title={title} text={text} />
        ))}
      </ul>

      <div className="ux-problem-row">
        <h2>What students need</h2>
        <p>{needs.text}</p>
      </div>
      <ul className="ux-notes is-needs">
        {needs.items.map(([title, text]) => (
          <Note key={title} title={title} text={text} />
        ))}
      </ul>
    </section>
  );
}

export default Problem;
