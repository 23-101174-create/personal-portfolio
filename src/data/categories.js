import content from "./content";
import projects, { shotOf } from "./projects";

const info = {
  "UI/UX Design": {
    about: "App screens, user flows and the small choices that make an interface feel easy to use.",
    picks: ["netflix-profiles", "spotify", "leo-game"],
    tone: { front: "var(--milkshake)", back: "var(--smoothie)", ink: "var(--bg)" },
  },
  "Web Design": {
    about: "Websites for restaurants, tours, a music legend and an ice cream shop, designed page by page.",
    picks: ["egypt-wonders-tours", "fruzzy", "umm-kulthum"],
    tone: { front: "var(--sorbet)", back: "var(--milkshake)", ink: "var(--bg)" },
  },
  Branding: {
    about: "Logos, packaging, posters and merch that give a name its own look and feel.",
    picks: ["mimix", "el-gouna-cap", "el-gouna-billboard"],
    tone: { front: "var(--smoothie)", back: "var(--sorbet)", ink: "var(--sorbet)" },
  },
  "3D Modeling & Art": {
    about: "Models, materials and lighting, built from scratch and rendered in 3D.",
    picks: ["robot", "game-house", "glass-perfume"],
    tone: { front: "var(--cream)", back: "var(--milkshake)", ink: "var(--bg)" },
  },
};

const tones = Object.values(info).map((item) => item.tone);

const names = content.categories
  ? content.categories.map((row) => row.name).filter((name) => projects.some((project) => project.category === name))
  : [...new Set(projects.map((project) => project.category))];

const categories = names.map((name, i) => {
  const list = projects.filter((project) => project.category === name);
  const row = content.categories?.find((item) => item.name === name);
  const extra = { about: "", picks: [], tone: tones[i % tones.length], ...info[name] };
  const chosen = extra.picks.map((slug) => list.find((project) => project.slug === slug)).filter(Boolean);
  const previews = (chosen.length ? chosen : list.slice(0, 3)).map((project) => ({
    ...shotOf(project),
    title: project.title,
  }));
  return { name, about: row ? row.description || "" : extra.about, tone: extra.tone, count: list.length, previews };
});

export const linkOf = (name) => `/projects?category=${encodeURIComponent(name)}`;

export default categories;
