import {
  SiBlender,
  SiElementor,
  SiFigma,
  SiGithub,
  SiNetlify,
  SiReact,
  SiSupabase,
  SiWordpress,
} from "react-icons/si";
import { VscVscode } from "react-icons/vsc";
import journey from "./journey";
import projects from "./projects";

const [cyshield, campusConnect, eui] = journey;

const pick = (slug) => {
  const project = projects.find((item) => item.slug === slug);
  return { title: project.title, kind: project.category, to: `/projects/${project.slug}` };
};

const resume = {
  cv: "/Rawda-Ehab-CV.pdf",
  file: "Rawda-Ehab-CV.pdf",
  title: "UI/UX Designer",
  place: "New Cairo, Egypt",
  phone: "+20 112 227 0301",
  intro:
    "Experience, education and skills, set on one page you can read in a minute. The projects are one click away.",
  profile:
    "A UI/UX designer and Digital Arts and Design student with hands-on experience in user research, wireframing, prototyping and responsive web and mobile interface design. I combine visual design with front-end development, with more interests in branding and 3D design.",
  focus: ["UI/UX Design", "Graphic Design & Branding", "Web Design", "Front-End Development", "3D Modeling"],
  internship: { ...cyshield, role: "UX/UI Intern – Level 1" },
  campus: {
    ...campusConnect,
    about:
      "Explored how university students find compatible study partners based on courses, schedules and learning preferences.",
    did: [
      "Developed research goals and a competitor analysis",
      "Created personas, an empathy map and a user flow",
      "Sketched Crazy 8s and turned them into low-fidelity wireframes",
      "Designed the high-fidelity onboarding and home screens",
    ],
  },
  simulation: {
    when: "3 weeks",
    place: "Egypt University of Informatics",
    role: "Simulation Internship",
    about:
      "Created a professional showreel and took part in university design projects and UI/UX practice activities.",
  },
  school: {
    ...eui,
    place: "Egypt University of Informatics (EUI)",
    when: "Expected graduation: 2027",
    role: "Faculty of Digital Arts and Design",
    major: "Major: UI/UX Design",
    status: "University student",
  },
  languages: [
    { name: "Arabic", level: "Native" },
    { name: "English", level: "Very good" },
  ],
  skills: [
    {
      name: "UI/UX Design",
      items: [
        "User research",
        "Problem framing",
        "Personas",
        "Information architecture",
        "User flows",
        "Wireframing",
        "Prototyping",
        "Usability testing",
        "Design systems",
        "Responsive web and mobile design",
        "Developer handoff",
      ],
    },
    {
      name: "Graphic Design & Branding",
      items: [
        "Visual identity",
        "Logo design",
        "Brand guidelines",
        "Packaging",
        "Posters and billboards",
        "Merchandise",
        "Business cards",
      ],
    },
    {
      name: "Web Design & Development",
      items: [
        "Web design",
        "HTML",
        "CSS",
        "JavaScript",
        "React",
        "Framer Motion",
        "WordPress",
        "Elementor",
        "Git",
        "Supabase",
      ],
    },
    {
      name: "3D Modeling",
      items: ["Modeling", "Materials", "Lighting", "Rendering"],
    },
  ],
  tools: [
    {
      name: "Design",
      items: [
        { name: "Figma", Icon: SiFigma },
        { name: "Illustrator", mark: "Ai" },
        { name: "Photoshop", mark: "Ps" },
        { name: "Blender", Icon: SiBlender },
      ],
    },
    {
      name: "Build",
      items: [
        { name: "VS Code", Icon: VscVscode },
        { name: "GitHub", Icon: SiGithub },
        { name: "React", Icon: SiReact },
        { name: "WordPress", Icon: SiWordpress },
        { name: "Elementor", Icon: SiElementor },
        { name: "Supabase", Icon: SiSupabase },
        { name: "Netlify", Icon: SiNetlify },
      ],
    },
  ],
  work: [
    { title: "CampusConnect", kind: "UX Case Study", to: "/ux-case-study" },
    pick("mimix"),
    pick("el-gouna-billboard"),
    pick("egypt-wonders-tours"),
    pick("spotify"),
    pick("robot"),
  ],
};

export default resume;
