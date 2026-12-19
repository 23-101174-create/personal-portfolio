import content from "./content";
import projects, { findProject, shotOf } from "./projects";
import { layers, screens } from "./campus";
import { linkOf } from "./categories";
import profile from "./profile";
import mimixLogo from "../assets/images/details/mimix-04.jpg";
import mimixPack from "../assets/images/details/mimix-06.jpg";
import mimixBus from "../assets/images/details/mimix-10.jpg";
import house1 from "../assets/images/3d/house-1.jpg";
import house2 from "../assets/images/3d/house-2.jpg";
import house3 from "../assets/images/3d/house-3.jpg";
import house4 from "../assets/images/3d/house-4.jpg";
import house5 from "../assets/images/3d/house-5.jpg";
import house6 from "../assets/images/3d/house-6.jpg";
import house7 from "../assets/images/3d/house-7.jpg";

const github = profile.socials.find((social) => social.name === "GitHub")?.url;

const local = [
  {
    id: "ui-ux",
    name: "UI/UX Design",
    title: ["UI/UX", "Design"],
    text: "I design screens that are easy to understand, starting from what people need and ending with an interface that has its own look.",
    list: [
      "User research",
      "User flows",
      "Wireframes",
      "Mobile app screens",
      "High-fidelity UI",
      "Clickable prototypes",
    ],
    work: { text: "View related work", to: linkOf("UI/UX Design") },
    related: [
      { title: "CampusConnect", to: "/ux-case-study" },
      { title: "Leo game", to: "/projects/leo-game" },
      { title: "Spotify", to: "/projects/spotify" },
    ],
  },
  {
    id: "branding",
    name: "Branding & Visual Identity",
    title: ["Branding", "& Visual Identity"],
    text: "I give a name its own personality, then carry it from the logo to everything people can see and hold.",
    list: [
      "Logo design",
      "Visual identities",
      "Type and colour",
      "Brand guidelines",
      "Packaging",
      "Posters and merch",
    ],
    work: { text: "View related work", to: linkOf("Branding") },
    related: [
      { title: "Mimix", to: "/projects/mimix" },
      { title: "El Gouna", to: "/projects/el-gouna-cap" },
      { title: "Beauty Salon", to: "/projects/beauty-salon-business-cards" },
    ],
  },
  {
    id: "web",
    name: "Web Design",
    title: ["Web", "Design"],
    text: "I design websites with a strong first look and a clear way around, from one landing page to a full set of pages.",
    list: [
      "Website interfaces",
      "Landing pages",
      "Responsive layouts",
      "Booking and menu pages",
      "Website prototypes",
    ],
    work: { text: "View related work", to: linkOf("Web Design") },
    related: [
      { title: "Egypt Wonders", to: "/projects/egypt-wonders-tours" },
      { title: "Fruzzy", to: "/projects/fruzzy" },
      { title: "Umm Kulthum", to: "/projects/umm-kulthum" },
    ],
  },
  {
    id: "front-end",
    name: "Front-End Development",
    title: ["Front-End", "Development"],
    text: "I turn designs into pages that work. The code here is HTML, CSS and JavaScript, and it makes a button like the one under it.",
    list: [
      "React interfaces",
      "Responsive pages",
      "HTML, CSS and JavaScript",
      "Website animations",
      "WordPress",
    ],
    work: { text: "See my GitHub", href: github },
    related: [],
  },
  {
    id: "3d",
    name: "3D Modeling & Art",
    title: ["3D Modeling", "& Art"],
    text: "I model objects and small scenes in Blender. Move across the house to walk around it.",
    list: ["Object modeling", "Low-poly game assets", "Materials", "Lighting and rendering", "Product shots"],
    work: { text: "View related work", to: linkOf("3D Modeling & Art") },
    related: [
      { title: "Game house", to: "/projects/game-house" },
      { title: "Robot", to: "/projects/robot" },
      { title: "Glass Perfume", to: "/projects/glass-perfume" },
    ],
  },
];

const alive = (item) => {
  const slug = item.to.split("/projects/")[1];
  return !slug || projects.some((project) => project.slug === slug);
};

const fromRow = (row) => {
  const own = local.find((service) => service.id === row.slug);
  const inside = row.link_url?.startsWith("/");
  const related = projects
    .filter((project) => project.category === row.categories?.name)
    .slice(0, 3)
    .map(({ title, slug }) => ({ title, to: `/projects/${slug}` }));

  return {
    id: row.slug,
    look: own ? row.slug : "web",
    name: row.name,
    title: row.title_lines.length ? row.title_lines : [row.name],
    text: row.description,
    list: row.deliverables,
    work: row.link_url && {
      text: row.link_label || "View related work",
      ...(inside ? { to: row.link_url } : { href: row.link_url }),
    },
    related: own ? own.related : related,
    category: row.categories?.name,
  };
};

const services = (content.services?.map(fromRow) || local).map((service) => ({
  ...service,
  related: service.related.filter(alive),
}));

const find = findProject;

const image = (slug, w, shot = find(slug)) => ({
  type: "image",
  src: shot.src,
  w,
  h: (w * shot.height) / shot.width,
  title: find(slug).title,
  to: `/projects/${find(slug).slug}`,
});

const site = (slug, w) => {
  const shot = image(slug, w);
  return { ...shot, type: "site", h: shot.h + 1.8 };
};

const phone = { w: 21.6, h: 47 };
const cuts = [0, 18.2, 25.7, 44.4, 69.2, 90.2, 100];
const overlap = 0.14;
const strip = (i) => ({
  type: "strip",
  src: screens.home.src,
  w: phone.w,
  h: (phone.h * (cuts[i + 1] - cuts[i])) / 100 + (i === 5 ? 0 : overlap),
  top: (phone.h * cuts[i]) / 100,
  full: phone.h,
  edge: i === 0 ? "top" : i === 5 ? "bottom" : "",
  name: layers[i].name,
});

const codes = [
  {
    name: "HTML",
    text: `<a
  href="/contact"
  class="button"
>
  <span class="fill"></span>
  <span class="label">
    It works, press it
  </span>
</a>`,
  },
  {
    name: "CSS",
    text: `.button:hover {
  transform:
    translate(-2px, -2px)
    rotate(-1.5deg);
}

.button:hover .fill {
  clip-path: inset(0);
}`,
  },
  {
    name: "JavaScript",
    text: `const button =
  document.querySelector(
    ".button"
  );

button.addEventListener(
  "pointermove",
  followMouse
);`,
  },
];
const code = (i) => ({ type: "code", ...codes[i], w: 19, h: 21.5 });

const phoneX = 25;
const stripY = (i) => (phone.h * ((cuts[i] + cuts[i + 1]) / 2 - 50)) / 100 + (i === 5 ? 0 : overlap / 2);

export const turns = [house4, house1, house6, house7, house3, house2, house5];

const views = [
  {
    faces: [
      { type: "phone", src: screens.home.src, w: 12.4, h: 27 },
      { ...image("mimix", 28, { src: mimixLogo, width: 1700, height: 1349 }), to: undefined },
      { ...image("egypt-wonders-tours", 30), to: undefined },
      { ...code(0), w: 20, h: 24 },
      { ...image("el-gouna-cap", 31), to: undefined },
      { ...image("robot", 27, shotOf(find("robot"))), to: undefined },
    ],
    from: [
      [1.2, 9.5, 16, 0, 42, 0],
      [11, 12.4, 10, 0, 42, 0],
      [20, 13.4, 5, 0, 42, 0],
      [29, 11.6, 0, 0, 42, 0],
      [37.5, 13.6, -6, 0, 42, 0],
      [46.5, 13, -14, 0, 42, 0],
    ],
    view: [24, 9, 68, 40],
  },
  {
    faces: [0, 1, 2, 3, 4, 5].map(strip),
    from: [
      [12, -24, 4, 12, -28, 0],
      [36, -16, 14, 12, -28, 0],
      [16, -9, 8, 12, -28, 0],
      [35, 3, 18, 12, -28, 0],
      [14, 13, 10, 12, -28, 0],
      [33, 24, 22, 12, -28, 0],
    ],
    to: [0, 1, 2, 3, 4, 5].map((i) => [phoneX, stripY(i), 0, 0, 0, 0]),
    view: [phoneX, 0, 34, 49],
  },
  {
    faces: [
      image("mimix", 25.5, { src: mimixLogo, width: 1700, height: 1349 }),
      image("mimix", 25.5, { src: mimixBus, width: 1512, height: 850 }),
      image("el-gouna-cap", 31.2),
      image("mimix", 11.8, { src: mimixPack, width: 980, height: 1143 }),
      image("beauty-salon-business-cards", 18.4),
      image("el-gouna-billboard", 19),
    ],
    from: [
      [-30, -3, 10, 0, 0, -7],
      [-26, 20, 0, 0, 0, 5],
      [2, -6, 6, 0, 0, 6],
      [-12, 14, 16, 0, 0, -10],
      [10, 18, 8, 0, 0, 8],
      [34, 14, 12, 0, 0, -6],
    ],
    to: [
      [-34.25, -2.9, 0, 0, 0, 0],
      [-34.25, 15.35, 0, 0, 0, 0],
      [-4.9, -2.65, 0, 0, 0, 0],
      [-14.6, 15.6, 0, 0, 0, 0],
      [1.5, 15.6, 0, 0, 0, 0],
      [23.2, 16.2, 0, 0, 0, 0],
    ],
    small: [0, 1, 2, 3, 4],
    view: [-18.2, 4.8, 59, 37],
  },
  {
    faces: [
      site("egypt-wonders-tours", 36),
      site("fruzzy", 25),
      site("umm-kulthum", 25),
      site("macan-restaurant", 28),
      site("beauty-store", 24),
      site("city-arcade", 22),
    ],
    from: [
      [16, -2, -30, 34, 0, 0],
      [17, 0, -24, 34, 0, 0],
      [18, 2, -18, 34, 0, 0],
      [19, 4, -12, 34, 0, 0],
      [20, 6, -6, 34, 0, 0],
      [21, 8, 0, 34, 0, 0],
    ],
    to: [
      [4, -11.5, 0, 0, 0, 0],
      [34.5, -11, 2, 0, 0, 0],
      [14.5, 12, 6, 0, 0, 0],
      [33, 13.5, 4, 0, 0, 0],
      [23, -1, 10, 0, 0, 0],
      [-4, 14, 10, 0, 0, 0],
    ],
    view: [16, 0, 66, 52],
  },
  {
    faces: [
      code(0),
      code(1),
      code(2),
      { type: "outline", w: 34, h: 11 },
      { type: "fill", w: 34, h: 11 },
      { type: "button", w: 34, h: 11 },
    ],
    from: [
      [-36, -10, 0, 8, 34, 0],
      [-20, -9, -6, 8, 34, 0],
      [-4, -8, -12, 8, 34, 0],
      [-19, 22, -6, 52, 0, -24],
      [-19, 15, 0, 52, 0, -24],
      [-19, 8, 6, 52, 0, -24],
    ],
    to: [
      [-37.5, -9.5, 0, 0, 0, 0],
      [-17.5, -9.5, 0, 0, 0, 0],
      [2.5, -9.5, 0, 0, 0, 0],
      [-17.5, 13.5, 0, 0, 0, 0],
      [-17.5, 13.5, 0.2, 0, 0, 0],
      [-17.5, 13.5, 0.4, 0, 0, 0],
    ],
    phone: [
      [-27.5, -19, 0, 0, 0, 0],
      [-7.5, -19, 0, 0, 0, 0],
      [-17.5, 3.5, 0, 0, 0, 0],
      [-17.5, 23.5, 0, 0, 0, 0],
      [-17.5, 23.5, 0.2, 0, 0, 0],
      [-17.5, 23.5, 0.4, 0, 0, 0],
    ],
    tall: 1.5,
    view: [-17.5, -0.5, 39, 59],
  },
  {
    faces: [
      { type: "turn", w: 58, h: 32.6, title: "Low-Poly Game House", to: "/projects/game-house" },
      image("robot", 13.45, shotOf(find("robot"))),
      image("car-game", 20.6, shotOf(find("car-game"))),
      image("drone", 20.6, shotOf(find("drone"))),
      image("glass-perfume", 15.6, shotOf(find("glass-perfume"))),
      image("exhibition-booth", 16.05, shotOf(find("exhibition-booth"))),
    ],
    from: [
      [18, -6, -30, 0, -30, 0],
      [-36, 14, 10, 0, 40, 0],
      [-18, 16, 10, 0, 40, 0],
      [0, 18, 10, 0, 40, 0],
      [18, 18, 10, 0, 40, 0],
      [36, 18, 10, 0, 40, 0],
    ],
    to: [
      [18.4, -5.5, 0, 0, 0, 0],
      [-40.3, 19.6, 0, 0, 0, 0],
      [-21.25, 19.6, 0, 0, 0, 0],
      [1.35, 19.6, 0, 0, 0, 0],
      [21.45, 19.6, 0, 0, 0, 0],
      [39.3, 19.6, 0, 0, 0, 0],
    ],
    view: [18.4, -5.5, 58, 33],
    small: [0],
  },
];

const [hello, ...boards] = views;
const places = [36, 25, 25, 28, 24, 22];

const boardOf = (service) => {
  const index = local.findIndex((item) => item.id === service.id);
  if (index >= 0) return boards[index];
  const list = [
    ...projects.filter((project) => project.category === service.category),
    ...projects.filter((project) => project.category !== service.category),
  ];
  return { ...boards[2], faces: places.map((w, i) => site(list[i % list.length].slug, w)) };
};

export const scenes = [hello, ...services.map(boardOf)];

export const stages = [
  ["Discover", "Understand the problem, the people it's for and what the project really needs."],
  ["Explore", "Research, sketch, try different directions and pick the one worth building."],
  ["Create", "Design it properly, test it, change it and test it again."],
  ["Refine", "Go back over the small things, then prepare the final files."],
];

export default services;
