import { motion } from "framer-motion";
import { SiBlender, SiCss, SiFigma, SiHtml5, SiJavascript, SiReact, SiWordpress } from "react-icons/si";
import Pit from "../../components/Pit/Pit";
import "./Toolkit.css";

const letters = (text) => <span className="toolkit-letters">{text}</span>;

const tools = [
  { name: "Figma", icon: <SiFigma /> },
  { name: "Illustrator", icon: letters("Ai") },
  { name: "Photoshop", icon: letters("Ps") },
  { name: "Blender", icon: <SiBlender /> },
  { name: "React", icon: <SiReact /> },
  { name: "JavaScript", icon: <SiJavascript /> },
  { name: "WordPress", icon: <SiWordpress /> },
  { name: "HTML5", icon: <SiHtml5 /> },
  { name: "CSS3", icon: <SiCss /> },
];
const colors = ["cream", "blue", "pink"];

const ground = [
  [0, 0],
  [45, 0],
  [45, 230],
  [52, 280],
  [72, 312],
  [100, 326],
  [130, 330],
  [330, 330],
  [385, 235],
  [440, 330],
  [560, 330],
  [720, 150],
  [860, 330],
  [920, 330],
  [920, 60],
  [1000, 30],
];

function Toolkit() {
  const items = tools.map((tool, i) => ({
    key: tool.name,
    className: `tool tool-${colors[i % colors.length]}`,
    content: (
      <>
        <span className="tool-icon">{tool.icon}</span>
        <span className="tool-name">{tool.name}</span>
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
