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
import content from "./content";
import { campusConnect, cyshield, eui } from "./journey";
import projects from "./projects";
import { addedTools, hasTool } from "./tools";

const pick = (slug) => {
  const project = projects.find((item) => item.slug === slug);
  return project && { title: project.title, kind: project.category, to: `/projects/${project.slug}` };
};

const experiences = [
  { ...cyshield, kind: "Internship", role: "UX/UI Intern – Level 1" },
  {
    ...campusConnect,
    role: "CampusConnect",
    place: "UX case study · Finding a study group",
    about:
      "Explored how university students find compatible study partners based on courses, schedules and learning preferences.",
    did: [
      "Developed research goals and a competitor analysis",
      "Created personas, an empathy map and a user flow",
      "Sketched Crazy 8s and turned them into low-fidelity wireframes",
      "Designed the high-fidelity onboarding and home screens",
    ],
    link: "/ux-case-study",
  },
  {
    when: "3 weeks",
    kind: "Internship",
    place: "Egypt University of Informatics",
    role: "Simulation Internship",
    about:
      "Created a professional showreel and took part in university design projects and UI/UX practice activities.",
    did: [],
    learned: [],
  },
];

const fromRow = (row) => ({
  when: row.period,
  kind: row.case_study_id ? undefined : row.kind,
  place: row.case_study_id ? experiences[1].place : row.organization,
  role: row.role.split(": ").pop(),
  about: row.summary,
  did: row.highlights,
  learned: row.skills,
  link: row.case_study_id ? "/ux-case-study" : undefined,
});

const school = {
  ...eui,
  place: "Egypt University of Informatics (EUI)",
  when: "Expected graduation: 2027",
  role: "Faculty of Digital Arts and Design",
  major: "Major: UI/UX Design",
  status: "University student",
};

const schoolOf = (row) => ({
  place: row.institution,
  when: row.expected_graduation && `Expected graduation: ${row.expected_graduation}`,
  role: row.faculty,
  major: row.major && `Major: ${row.major}`,
  status: row.status,
  about: row.summary,
  did: row.course_projects,
  logo: row.institution.includes("(EUI)"),
});

const row = content.profile?.[0];
const seedCv = "/Rawda-Ehab-CV.pdf";
const uploadedCv = row?.cv_url && !row.cv_url.endsWith(seedCv) ? row.cv_url : "";

const skillRows = content.skills?.filter((skill) => skill.page === "resume");
const skillGroups = skillRows && [...new Set(skillRows.map((skill) => skill.category))].map((name) => ({
  name,
  items: skillRows.filter((skill) => skill.category === name).map((skill) => skill.name),
}));

const toolSlugs = { "VS Code": "vs-code" };
const toolsOf = (name, items) => [
  ...items.filter((tool) => hasTool(toolSlugs[tool.name] || tool.name.toLowerCase())),
  ...addedTools
    .filter((tool) => tool.category === name)
    .map((tool) => ({ name: tool.name, mark: tool.name.slice(0, 2) })),
];

const resume = {
  cv: uploadedCv || seedCv,
  download: uploadedCv ? `${uploadedCv}?download=Rawda-Ehab-CV.pdf` : seedCv,
  file: "Rawda-Ehab-CV.pdf",
  title: row?.title || "UI/UX Designer",
  place: row?.location || "New Cairo, Egypt",
  phone: row ? row.phone : "+20 112 227 0301",
  intro:
    row?.resume_intro ||
    "Experience, education and skills, set on one page you can read in a minute. The projects are one click away.",
  profile:
    row?.resume_summary ||
    "A UI/UX designer and Digital Arts and Design student with hands-on experience in user research, wireframing, prototyping and responsive web and mobile interface design. I combine visual design with front-end development, with more interests in branding and 3D design.",
  focus: row?.focus_areas || ["UI/UX Design", "Graphic Design & Branding", "Web Design", "Front-End Development", "3D Modeling"],
  experiences: content.experiences?.map(fromRow) || experiences,
  schools: content.education?.map(schoolOf) || [school],
  languages: [
    { name: "Arabic", level: "Native" },
    { name: "English", level: "Very good" },
  ],
  skills: skillGroups || [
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
      items: toolsOf("Design", [
        { name: "Figma", Icon: SiFigma },
        { name: "Illustrator", mark: "Ai" },
        { name: "Photoshop", mark: "Ps" },
        { name: "Blender", Icon: SiBlender },
      ]),
    },
    {
      name: "Build",
      items: toolsOf("Build", [
        { name: "VS Code", Icon: VscVscode },
        { name: "GitHub", Icon: SiGithub },
        { name: "React", Icon: SiReact },
        { name: "WordPress", Icon: SiWordpress },
        { name: "Elementor", Icon: SiElementor },
        { name: "Supabase", Icon: SiSupabase },
        { name: "Netlify", Icon: SiNetlify },
      ]),
    },
  ],
  work: [
    { title: "CampusConnect", kind: "UX Case Study", to: "/ux-case-study" },
    pick("mimix"),
    pick("el-gouna-billboard"),
    pick("egypt-wonders-tours"),
    pick("spotify"),
    pick("robot"),
  ].filter(Boolean),
};

export default resume;
