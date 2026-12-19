import { findProject } from "./projects";

const sample = findProject("mimix");

const sitemap = [
  { name: "Preloader", note: "plays before home" },
  { name: "Home", path: "/" },
  { name: "About Me", path: "/about" },
  { name: "All Projects", path: "/projects" },
  { name: "Categories", path: "/categories" },
  { name: "Project Details", path: `/projects/${sample.slug}`, note: sample.title },
  { name: "Project Case Study", path: `/projects/${sample.slug}/case-study`, note: sample.title },
  { name: "Project Gallery", path: "/gallery" },
  { name: "VR Museum", path: "/vr", note: "Beyond the Frame" },
  { name: "UX Case Study", path: "/ux-case-study" },
  { name: "Services", path: "/services" },
  { name: "Resume / CV", path: "/resume" },
  { name: "Contact", path: "/contact" },
  { name: "Thank You", note: "after you send a letter" },
  { name: "Sitemap", path: "/sitemap", note: "you are here" },
  { name: "404", note: "when a link is wrong" },
];

export default sitemap;
