import content from "./content";

const local = [
  {
    when: "Jul – Aug 2026",
    place: "CyShield",
    role: "UX/UI Intern · Level 1",
    about:
      "A month-long UX/UI internship where I went through the full design process week by week, from research to handoff.",
    did: [
      "Researched users and wrote a one-page research summary",
      "Learned Figma and designed a low-fidelity set of 5+ screens",
      "Built a mid-fidelity file with reusable components",
      "Made a clickable prototype and ran usability tests",
      "Prepared a developer handoff and a final presentation",
    ],
    learned: [
      "User research",
      "Wireframing",
      "Design systems",
      "Prototyping",
      "Usability testing",
      "Developer handoff",
    ],
  },
  {
    when: "Final internship project",
    place: "CampusConnect",
    role: "UX case study · Finding a study group",
    about:
      "A mobile-first app concept that helps university students find, join or create study groups by course and availability, because today that information is scattered everywhere.",
    did: [
      "Defined the problem students face when looking for a study group",
      "Created a persona: Ahmed, a first-year engineering student",
      "Mapped the research around discovery, decision, trust and coordination",
    ],
    learned: ["Problem framing", "Personas", "User flows", "Mobile-first design"],
  },
  {
    when: "Currently",
    place: "Egypt University of Informatics",
    role: "Student",
    about: "Where I keep learning by building real projects across design and development.",
    did: [
      "Brand guidelines, user flows and IA diagrams for PATRN",
      "A dashboard and its database ERD",
      "A CMS website for a graphic design agency",
      "E-commerce SEO and blog integration",
      "AI chatbots and communication tools in WordPress",
      "Working with Supabase",
    ],
    learned: ["Branding", "Information architecture", "WordPress", "Supabase"],
    logo: true,
  },
];

const campus = local[1];

const experiences = content.experiences
  ?.filter((row) => row.highlights.length)
  .map((row) =>
    row.case_study_id
      ? campus
      : {
          when: row.period,
          place: row.organization,
          role: row.role.replace(" – ", " · "),
          about: row.summary,
          did: row.highlights,
          learned: row.skills,
        },
  );

const schools = content.education?.map((row) => ({
  when: "Currently",
  place: row.institution.replace(/ \(.*\)$/, ""),
  role: "Student",
  about: row.summary,
  did: row.course_projects,
  learned: row.skills,
  logo: row.institution.includes("(EUI)"),
}));

const journey = experiences ? [...experiences, ...schools] : local;

export const [cyshield, campusConnect, eui] = local;

export default journey;
