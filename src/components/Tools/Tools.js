import { motion } from "framer-motion";
import Magnet from "../Magnet/Magnet";
import Shape from "../Shape/Shape";
import tools from "../../data/tools";
import "./Tools.css";

const shapes = ["flower", "soft", "burst", "star"];
const colors = ["var(--milkshake)", "var(--smoothie)", "var(--cream)", "var(--sorbet)"];
const spread = (i, step, range) => ((i * step) % range) - Math.floor(range / 2);

function Tools({ list }) {
  const items = list.filter((key) => tools[key]);

  return (
    <motion.section
      className="tools"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.35 }}
    >
      <h2 className="tools-title">
        <span className="tools-mask">
          <motion.span
            variants={{ hidden: { y: "105%" }, shown: { y: 0 } }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            Made with
          </motion.span>
        </span>
      </h2>
      <ul className="tools-list">
        {items.map((key, i) => {
          const tool = tools[key];
          const Icon = tool.Icon;
          return (
            <motion.li
              key={key}
              className="tool"
              style={{ "--float": `${3 + (i % 3)}s`, "--delay": `${i * -0.7}s` }}
              variants={{
                hidden: { x: spread(i, 7, 9) * 60, y: 160, rotate: spread(i, 5, 7) * 25, scale: 0 },
                shown: { x: 0, y: 0, rotate: 0, scale: 1 },
              }}
              transition={{ type: "spring", stiffness: 120, damping: 12, delay: 0.25 + i * 0.12 }}
            >
              <Magnet strength={0.4}>
                <span className="tool-badge">
                  <Shape
                    kind={shapes[i % shapes.length]}
                    color={colors[i % colors.length]}
                    className="tool-shape"
                  />
                  <span className="tool-icon">
                    {Icon ? (
                      <Icon color={tool.color} aria-hidden="true" />
                    ) : tool.src ? (
                      <img src={tool.src} alt="" width="64" height="64" />
                    ) : (
                      <span className="tool-letters" aria-hidden="true">
                        {tool.letters}
                      </span>
                    )}
                  </span>
                </span>
              </Magnet>
              <motion.span
                className="tool-name"
                variants={{ hidden: { y: 20, opacity: 0 }, shown: { y: 0, opacity: 1 } }}
                transition={{ duration: 0.5, delay: 0.6 + i * 0.12 }}
              >
                {tool.name}
              </motion.span>
            </motion.li>
          );
        })}
      </ul>
    </motion.section>
  );
}

export default Tools;
