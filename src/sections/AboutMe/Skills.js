import { motion } from "framer-motion";
import {
  SiBlender,
  SiCss,
  SiFigma,
  SiGithub,
  SiHtml5,
  SiJavascript,
  SiReact,
  SiSupabase,
  SiWordpress,
} from "react-icons/si";
import { VscVscode } from "react-icons/vsc";
import content from "../../data/content";
import { addedTools, hasTool } from "../../data/tools";
import Shape from "../../components/Shape/Shape";
import "./Skills.css";

const defaults = [
  {
    name: "Design",
    color: "pink",
    skills: ["UI/UX Design", "Wireframing", "Prototyping", "Visual Design", "Design Systems"],
  },
  {
    name: "Development",
    color: "blue",
    skills: ["HTML", "CSS", "JavaScript", "React", "Responsive Web Design"],
  },
  {
    name: "Research",
    color: "lavender",
    skills: ["User Research", "User Flows", "Information Architecture", "Usability Testing"],
  },
];

const colors = ["pink", "blue", "lavender"];
const rows = content.skills?.filter((row) => row.page === "about");
const groups = rows
  ? [...new Set(rows.map((row) => row.category))].map((name, i) => ({
      name,
      color: colors[i % colors.length],
      skills: rows.filter((row) => row.category === name).map((row) => row.name),
    }))
  : defaults;

const letters = (text) => <span className="skills-letters">{text}</span>;

const slugOf = (name) => name.toLowerCase().replace(/(html|css)\d/, "$1").replace(" ", "-");

const tools = [
  ...[
  { name: "Figma", icon: <SiFigma /> },
  { name: "Illustrator", icon: letters("Ai") },
  { name: "Photoshop", icon: letters("Ps") },
  { name: "VS Code", icon: <VscVscode /> },
  { name: "GitHub", icon: <SiGithub /> },
  { name: "React", icon: <SiReact /> },
  { name: "Supabase", icon: <SiSupabase /> },
  { name: "WordPress", icon: <SiWordpress /> },
  { name: "Blender", icon: <SiBlender /> },
  { name: "HTML5", icon: <SiHtml5 /> },
  { name: "CSS3", icon: <SiCss /> },
  { name: "JavaScript", icon: <SiJavascript /> },
  ].filter((tool) => hasTool(slugOf(tool.name))),
  ...addedTools.map((row) => ({
    name: row.name,
    icon: row.icon_url ? <img src={row.icon_url} alt="" /> : letters(row.name.slice(0, 2)),
  })),
];

function Skills() {
  return (
    <section className="skills">
      <h2 className="skills-title">
        What I bring <br /> to the table.
      </h2>

      <div className="skills-groups">
        {groups.map((group) => (
          <div key={group.name} className={`skills-group skills-${group.color}`}>
            <h3>{group.name}</h3>
            <motion.ul
              initial="hidden"
              whileInView="shown"
              viewport={{ once: true, amount: 0.5 }}
              transition={{ staggerChildren: 0.08 }}
            >
              {group.skills.map((skill, i) => (
                <motion.li
                  key={skill}
                  variants={{
                    hidden: { scale: 1.6, opacity: 0, rotate: i % 2 ? 8 : -8 },
                    shown: { scale: 1, opacity: 1, rotate: 0 },
                  }}
                  transition={{ type: "spring", bounce: 0.45, duration: 0.6 }}
                >
                  <span>{skill}</span>
                  {i < group.skills.length - 1 && (
                    <Shape kind="sparkle" color="currentColor" className="skills-dot" />
                  )}
                </motion.li>
              ))}
            </motion.ul>
          </div>
        ))}
      </div>

      <div className="skills-belt">
        <p className="skills-belt-title">Tools I use every day</p>
        <div className="skills-track">
          {[0, 1].map((copy) => (
            <ul key={copy} className="skills-tools" aria-hidden={copy === 1}>
              {tools.map((tool) => (
                <li key={tool.name}>
                  <span className="skills-icon">{tool.icon}</span>
                  <span className="skills-name">{tool.name}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Skills;
