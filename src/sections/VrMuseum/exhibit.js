import projects, { shotOf } from "../../data/projects";
import details, { imagesOf } from "../../data/details";
import categories from "../../data/categories";
import tools from "../../data/tools";
import extra from "./extra";
import cards1 from "../../assets/vr/salon-a-1.webp";
import cards2 from "../../assets/vr/salon-a-2.webp";
import cards3 from "../../assets/vr/salon-a-3.webp";
import cards4 from "../../assets/vr/salon-a-4.webp";
import mono1 from "../../assets/vr/salon-b-1.webp";
import mono2 from "../../assets/vr/salon-b-2.webp";
import mono3 from "../../assets/vr/salon-b-3.webp";
import mono4 from "../../assets/vr/salon-b-4.webp";
import car1 from "../../assets/vr/car-view-1.webp";
import car2 from "../../assets/vr/car-view-2.webp";
import car3 from "../../assets/vr/car-view-3.webp";
import car4 from "../../assets/vr/car-view-4.webp";
import car5 from "../../assets/vr/car-view-5.webp";
import car6 from "../../assets/vr/car-view-6.webp";
import robot from "../../assets/models/robot.glb";
import drone from "../../assets/models/drone.glb";
import car from "../../assets/models/car-game.glb";
import house from "../../assets/models/game-house.glb";
import perfume from "../../assets/models/glass-perfume.glb";
import booth from "../../assets/models/exhibition-booth.glb";

const models = {
  robot,
  drone,
  "car-game": car,
  "game-house": house,
  "glass-perfume": perfume,
  "exhibition-booth": booth,
};

const stationery = ([cards, letter, envelope, large]) => [
  { src: cards, width: 1400, height: 1051, caption: "Business cards" },
  { src: letter, width: 1400, height: 1050, caption: "Letterhead and cards" },
  { src: envelope, width: 1400, height: 1050, caption: "Envelope" },
  { src: large, width: 1400, height: 933, caption: "Large envelopes" },
];

const carViews = [
  [car1, "Front three-quarter view"],
  [car2, "Rear three-quarter view"],
  [car3, "Side profile"],
  [car4, "Front, headlights on"],
  [car5, "Rear, taillights on"],
  [car6, "View from above"],
].map(([src, view]) => ({ src, width: 1600, height: 900, caption: `VR exhibition model   ·   ${view}` }));

const roles = {
  "car-game":
    "For the original game car, I modelled it, set up its materials and lights and rendered it in Blender.",
};

const overviews = {
  "car-game":
    "The sports car model made for this VR exhibition, rendered from six angles. My original low-poly car, modelled in Blender for a 3D car game, is on my portfolio.",
};

const sharper = {
  "car-game": carViews,
  "beauty-salon-business-cards": stationery([cards2, cards1, cards3, cards4]),
  "beauty-salon-card-mockup": stationery([mono2, mono1, mono3, mono4]),
};

const order = {
  Branding: [
    "beauty-salon-card-mockup",
    "beauty-salon-business-cards",
    "el-gouna-frame",
    "mimix",
    "el-gouna-billboard",
    "el-gouna-cap",
  ],
  "UI/UX Design": [
    "jelly-dash",
    "ya-batata",
    "campusconnect",
    "little-geniuses-world",
    "leo-game",
    "netflix-profiles",
    "tv-home-screen",
    "spotify",
    "book-your-trip",
    "car-welcome-screen",
    "cib-atm",
    "smartwatch-screens",
  ],
  "Web Design": [
    "city-arcade",
    "beauty-store",
    "umm-kulthum",
    "silverstar-motors",
    "egypt-wonders-tours",
    "fruzzy",
    "grills-and-casseroles",
    "macan-restaurant",
  ],
  "3D Modeling & Art": ["drone", "glass-perfume", "robot", "exhibition-booth", "car-game", "game-house"],
};

const mainOf = (project) =>
  project.category === "3D Modeling & Art" || project.cover?.width > project.width ? shotOf(project) : project;

const imageList = (project, info) => {
  const seen = new Set();
  return [mainOf(project), shotOf(project), ...imagesOf(project, info)]
    .filter((image) => {
      if (!image || seen.has(image.src)) return false;
      seen.add(image.src);
      return true;
    })
    .map((image) => ({ src: image.src, width: image.width, height: image.height, caption: image.caption || "" }));
};

const fromPortfolio = (project) => {
  const info = details[project.slug] || {};
  const images = sharper[project.slug] || imageList(project, info);
  const { src, width, height } = sharper[project.slug] ? images[0] : mainOf(project);
  return {
    slug: project.slug,
    title: project.title,
    category: project.category,
    link: `/projects/${project.slug}`,
    model: models[project.slug] || null,
    flat: { src: project.src, width: project.width, height: project.height },
    main: { src, width, height },
    images,
    overview: overviews[project.slug] || info.intro || project.description || "",
    role: roles[project.slug] || info.role || "",
    tools: (info.tools || []).map((key) => tools[key]?.name).filter(Boolean),
    facts: (info.facts || []).slice(0, 3),
  };
};

const fromExtra = (item) => ({
  link: null,
  model: null,
  role: "",
  tools: [],
  facts: [],
  ...item,
  main: item.images[0],
  flat: item.images[0],
});

const all = [...projects.map(fromPortfolio), ...extra.map(fromExtra)];

let count = 0;

export const wings = Object.entries(order).map(([name, slugs], wing) => {
  const list = all.filter((work) => work.category === name);
  const place = (work) => (slugs.includes(work.slug) ? slugs.indexOf(work.slug) : 99);
  return {
    name,
    wing,
    about: categories.find((item) => item.name === name)?.about || "",
    works: list
      .sort((a, b) => place(a) - place(b))
      .map((work) => ({ ...work, wing, index: count++ })),
  };
});

export const works = wings.flatMap((wing) => wing.works);
