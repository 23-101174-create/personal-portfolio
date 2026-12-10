import { SiBlender, SiNetlify } from "react-icons/si";
import figma from "../assets/images/tools/figma.svg";
import illustrator from "../assets/images/tools/illustrator.svg";
import photoshop from "../assets/images/tools/photoshop.svg";
import html from "../assets/images/tools/html5.svg";
import css from "../assets/images/tools/css3.svg";
import javascript from "../assets/images/tools/javascript.svg";
import react from "../assets/images/tools/react.svg";
import wordpress from "../assets/images/tools/wordpress.svg";

const tools = {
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

export default tools;
