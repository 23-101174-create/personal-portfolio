import { SiBlender, SiNetlify } from "react-icons/si";
import content, { fileOf } from "./content";
import figma from "../assets/images/tools/figma.svg";
import illustrator from "../assets/images/tools/illustrator.svg";
import photoshop from "../assets/images/tools/photoshop.svg";
import html from "../assets/images/tools/html5.svg";
import css from "../assets/images/tools/css3.svg";
import javascript from "../assets/images/tools/javascript.svg";
import react from "../assets/images/tools/react.svg";
import wordpress from "../assets/images/tools/wordpress.svg";

const known = {
  blender: { name: "Blender", Icon: SiBlender, color: "#e87d0d" },
  netlify: { name: "Netlify", Icon: SiNetlify, color: "#32b5b0" },
  figma: { name: "Figma", src: figma },
  illustrator: { name: "Illustrator", src: illustrator },
  photoshop: { name: "Photoshop", src: photoshop },
  html: { name: "HTML", src: html },
  css: { name: "CSS", src: css },
  javascript: { name: "JavaScript", src: javascript },
  react: { name: "React", src: react },
  wordpress: { name: "WordPress", src: wordpress },
};

const tools = content.tools
  ? Object.fromEntries(
      content.tools.map((row) => {
        const own = known[row.slug];
        const uploaded = row.icon_url && fileOf(row.icon_url) === row.icon_url;
        const icon = own && !uploaded ? own : { src: row.icon_url, letters: row.name.slice(0, 2) };
        return [row.slug, { ...icon, name: row.name }];
      }),
    )
  : known;

export const addedTools = content.tools?.filter((row) => !row.icon_name && !known[row.slug]) || [];
export const hasTool = (slug) => !content.tools || content.tools.some((row) => row.slug === slug);

export default tools;
