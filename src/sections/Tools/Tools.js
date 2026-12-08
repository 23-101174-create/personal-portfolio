import { motion } from "framer-motion";
import "./Tools.css";

const tools = ["Figma", "Illustrator", "Photoshop", "Blender", "React", "JavaScript", "WordPress", "HTML5", "CSS3"];

function Tools() {
  return (
    <section className="tools">
      <motion.h2
        className="tools-title"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
      >
        Made with the tools <em>I trust.</em>
      </motion.h2>

      <ul className="tools-list">
        {tools.map((tool, i) => (
          <motion.li
            key={tool}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 + i * 0.06 }}
          >
            {tool}
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

export default Tools;
