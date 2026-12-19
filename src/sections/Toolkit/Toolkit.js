import { motion } from "framer-motion";
import Pit from "../../components/Pit/Pit";
import tools, { addedTools, hasTool } from "../../data/tools";
import "./Toolkit.css";

const picks = [
  "figma",
  "illustrator",
  "photoshop",
  "react",
  "blender",
  "javascript",
  "wordpress",
  "html",
  "css",
];
const shown = [...picks.filter(hasTool), ...addedTools.filter((row) => row.icon_url).map((row) => row.slug)];
const colors = ["cream", "pink", "sorbet"];

function Icon({ tool }) {
  if (tool.src) return <img src={tool.src} alt="" draggable="false" />;
  const Svg = tool.Icon;
  return <Svg style={{ color: tool.color }} />;
}

const ground = [
  [0, 188],
  [20, 199],
  [40, 229],
  [60, 264],
  [80, 294],
  [100, 313],
  [120, 322],
  [140, 322],
  [160, 318],
  [180, 311],
  [200, 303],
  [220, 294],
  [240, 286],
  [260, 280],
  [280, 276],
  [300, 276],
  [320, 280],
  [340, 286],
  [360, 294],
  [380, 303],
  [400, 311],
  [420, 318],
  [440, 324],
  [460, 328],
  [480, 329],
  [500, 329],
  [520, 327],
  [540, 323],
  [560, 317],
  [580, 310],
  [600, 301],
  [620, 291],
  [640, 280],
  [660, 269],
  [680, 261],
  [700, 254],
  [720, 250],
  [740, 250],
  [760, 254],
  [780, 261],
  [800, 269],
  [820, 280],
  [840, 290],
  [860, 298],
  [880, 302],
  [900, 298],
  [920, 283],
  [940, 257],
  [960, 224],
  [980, 196],
  [1000, 186],
];

function Toolkit() {
  const items = shown.map((id, i) => ({
    key: id,
    className: `kit kit-${colors[i % colors.length]}`,
    content: (
      <>
        <span className="kit-icon">
          <Icon tool={tools[id]} />
        </span>
        <span className="kit-name">{tools[id].name}</span>
      </>
    ),
  }));

  return (
    <section className="toolkit">
      <motion.h2
        className="toolkit-name"
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <span>Rawda</span>
        <span>Ehab</span>
      </motion.h2>

      <Pit className="toolkit-pit" items={items} ground={ground} gravity={0} />
    </section>
  );
}

export default Toolkit;
