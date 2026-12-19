import content, { fileOf } from "./content";
import project01 from "../assets/images/projects/project-01.png";
import project02 from "../assets/images/projects/project-02.png";
import project03 from "../assets/images/projects/project-03.png";
import project04 from "../assets/images/projects/project-04.png";
import project05 from "../assets/images/projects/project-05.png";
import project06 from "../assets/images/projects/project-06.png";
import project07 from "../assets/images/projects/project-07.png";
import project08 from "../assets/images/projects/project-08.png";
import project09 from "../assets/images/projects/project-09.png";
import project10 from "../assets/images/projects/project-10.png";
import project11 from "../assets/images/projects/project-11.png";
import project12 from "../assets/images/projects/project-12.png";
import project13 from "../assets/images/projects/project-13.png";
import project14 from "../assets/images/projects/project-14.png";
import project15 from "../assets/images/projects/project-15.png";
import project16 from "../assets/images/projects/project-16.png";
import project17 from "../assets/images/projects/project-17.png";
import project18 from "../assets/images/projects/project-18.png";
import project19 from "../assets/images/projects/project-19.png";
import mimixBoard from "../assets/images/projects/mimix-board.webp";

import perfume from "../assets/images/3d/perfume.jpg";
import drone from "../assets/images/3d/drone.jpg";
import robot from "../assets/images/3d/robot.jpg";
import car from "../assets/images/3d/car-2.jpg";
import house from "../assets/images/3d/house-1.jpg";
import booth from "../assets/images/3d/booth-1.jpg";
import perfumeCard from "../assets/images/3d/perfume-card.png";
import droneCard from "../assets/images/3d/drone-card.jpg";
import robotCard from "../assets/images/3d/robot-card.png";
import carCard from "../assets/images/3d/car-card.jpg";
import houseCard from "../assets/images/3d/house-card.png";
import boothCard from "../assets/images/3d/booth-card.png";

const originals = [
  {
    src: project01,
    width: 826,
    height: 549,
    alt: "El Gouna cap",
    title: "El Gouna cap",
    slug: "el-gouna-cap",
    category: "Branding",
    place: "hero",
    description:
      "Part of a visual identity for El Gouna, taking the arch logo off the screen and onto merchandise people can wear.",
  },
  {
    src: project02,
    width: 958,
    height: 637,
    alt: "El Gouna billboard",
    title: "El Gouna billboard",
    slug: "el-gouna-billboard",
    category: "Branding",
    place: "work",
    description:
      "An outdoor ad from the El Gouna identity, built to welcome visitors with the town's colours and its marina.",
  },
  {
    src: project03,
    width: 571,
    height: 356,
    alt: "Little Geniuses World",
    title: "Little Geniuses World",
    slug: "little-geniuses-world",
    category: "UI/UX Design",
    description:
      "A world for kids designed to feel friendly and fun, with soft characters and one big, clear way to start.",
  },
  {
    src: project04,
    width: 304,
    height: 431,
    cover: { src: mimixBoard, width: 2000, height: 1040 },
    alt: "Mimix poster",
    title: "Mimix",
    slug: "mimix",
    category: "Branding",
    description:
      "A candy brand identity with a bubbly logo and loud colours, carried from the poster onto the packaging.",
  },
  {
    src: project05,
    width: 933,
    height: 600,
    alt: "Leo game",
    title: "Leo game",
    slug: "leo-game",
    category: "UI/UX Design",
    place: "hero",
    description:
      "A game interface that introduces Leo, the hero, and keeps the screen simple so players know what to do next.",
  },
  {
    src: project06,
    width: 394,
    height: 295,
    alt: "Rawda's Beauty Salon cards",
    title: "Beauty Salon business cards",
    slug: "beauty-salon-business-cards",
    category: "Branding",
    description:
      "Business cards for Rawda's Beauty Salon, using a soft pink palette and an R monogram to feel calm and elegant.",
  },
  {
    src: project07,
    width: 390,
    height: 293,
    alt: "Rawda's Beauty Salon card",
    title: "Beauty Salon card mockup",
    slug: "beauty-salon-card-mockup",
    category: "Branding",
    place: "work",
    description:
      "The salon identity in use, showing how the front and back of the card work together as one brand.",
  },
  {
    src: project08,
    width: 688,
    height: 628,
    alt: "Fruzzy",
    title: "Fruzzy",
    slug: "fruzzy",
    category: "Web Design",
    description:
      "A website for an ice cream shop where the main idea is building your own scoop, with bold colours to match the brand.",
  },
  {
    src: project09,
    width: 683,
    height: 381,
    alt: "TV home screen",
    title: "TV home screen",
    slug: "tv-home-screen",
    category: "UI/UX Design",
    place: "work",
    description:
      "A smart TV home screen that brings a featured movie, recent picks and streaming apps together in one place.",
  },
  {
    src: project10,
    width: 682,
    height: 384,
    alt: "Netflix profiles",
    title: "Netflix profiles",
    slug: "netflix-profiles",
    category: "UI/UX Design",
    description:
      "My take on the Netflix profile screen, putting the featured show right behind the profile picker.",
  },
  {
    src: project12,
    width: 533,
    height: 362,
    alt: "Grills and Casseroles",
    title: "Grills and Casseroles",
    slug: "grills-and-casseroles",
    category: "Web Design",
    place: "work",
    description:
      "A restaurant website built around the food, leading visitors from the menu to booking a table.",
  },
  {
    src: project13,
    width: 573,
    height: 381,
    alt: "Beauty store",
    title: "Beauty store",
    slug: "beauty-store",
    category: "Web Design",
    place: "hero",
    description:
      "A skincare store landing page with a warm, rosy look and a single clear call to start shopping.",
  },
  {
    src: project14,
    width: 592,
    height: 390,
    alt: "Egypt Wonders Tours",
    title: "Egypt Wonders Tours",
    slug: "egypt-wonders-tours",
    category: "Web Design",
    place: "work",
    description:
      "A travel website for a tours company, designed to inspire visitors with Egypt and lead them to book a trip.",
  },
  {
    src: project15,
    width: 526,
    height: 352,
    alt: "Book your trip",
    title: "Book your trip",
    slug: "book-your-trip",
    category: "UI/UX Design",
    place: "hero",
    description:
      "The booking page of the Egypt Wonders Tours website, keeping the same look while focusing on one action.",
  },
  {
    src: project16,
    width: 501,
    height: 375,
    alt: "Umm Kulthum",
    title: "Umm Kulthum",
    slug: "umm-kulthum",
    category: "Web Design",
    description:
      "A tribute website to Umm Kulthum, using a vintage paper style and records to bring her era to the screen.",
  },
  {
    src: project17,
    width: 559,
    height: 362,
    alt: "Macan restaurant",
    title: "Macan restaurant",
    slug: "macan-restaurant",
    category: "Web Design",
    place: "work",
    description:
      "A warm, moody restaurant website for Macan that shows its menu and makes reservations easy to find.",
  },
  {
    src: project18,
    width: 605,
    height: 374,
    alt: "City Arcade",
    title: "City Arcade",
    slug: "city-arcade",
    category: "Web Design",
    description:
      "A real estate website where the property search by location, type and budget is the first thing you see.",
  },
  {
    src: project19,
    width: 382,
    height: 286,
    alt: "El Gouna frame",
    title: "El Gouna frame",
    slug: "el-gouna-frame",
    category: "Branding",
    place: "hero",
    description:
      "A framed poster from the El Gouna identity, showing the coastline from above in the brand's blue tones.",
  },
  {
    src: project11,
    width: 408,
    height: 335,
    alt: "Spotify",
    title: "Spotify",
    slug: "spotify",
    category: "UI/UX Design",
    description:
      "My take on the Spotify desktop app, organising playlists, top mixes and recently played artists.",
  },
  {
    src: perfume,
    width: 1600,
    height: 900,
    alt: "Glass Perfume",
    title: "Glass Perfume",
    slug: "glass-perfume",
    cover: { src: perfumeCard, width: 473, height: 351 },
    category: "3D Modeling & Art",
    description:
      "A perfume bottle modelled in Blender, with a glass body, pink liquid and a silver cap, rendered as a product shot.",
  },
  {
    src: drone,
    width: 1600,
    height: 900,
    alt: "Drone",
    title: "Drone",
    slug: "drone",
    cover: { src: droneCard, width: 1600, height: 900 },
    category: "3D Modeling & Art",
    description:
      "A quadcopter drone modelled in Blender, from the four rotors down to the camera hanging underneath.",
  },
  {
    src: robot,
    width: 1600,
    height: 900,
    alt: "Robot",
    title: "Robot",
    slug: "robot",
    cover: { src: robotCard, width: 479, height: 413 },
    category: "3D Modeling & Art",
    description:
      "A friendly little robot modelled in Blender from a 2D reference, then lit and rendered in a clean studio.",
  },
  {
    src: car,
    width: 1600,
    height: 900,
    alt: "3D Car Game",
    title: "3D Car Game",
    slug: "car-game",
    cover: { src: carCard, width: 1600, height: 900 },
    category: "3D Modeling & Art",
    description:
      "A red low-poly car modelled in Blender for a 3D car game, rendered from four angles with its headlights on.",
  },
  {
    src: house,
    width: 1600,
    height: 900,
    alt: "Low-Poly Game House",
    title: "Low-Poly Game House",
    slug: "game-house",
    cover: { src: houseCard, width: 382, height: 279 },
    category: "3D Modeling & Art",
    description:
      "A low-poly, game-ready house on a wooden deck, with a fence, stairs and warm lit windows, rendered from seven angles.",
  },
  {
    src: booth,
    width: 1600,
    height: 900,
    alt: "Exhibition Booth",
    title: "Exhibition Booth",
    slug: "exhibition-booth",
    cover: { src: boothCard, width: 490, height: 354 },
    category: "3D Modeling & Art",
    description:
      "An exhibition booth for a luxury brand, with curved arches, a lounge, a reception desk and a screen stand.",
  },
];

const fromRow = (row) => {
  const card = row.project_images.find((image) => image.is_cover);
  return {
    src: fileOf(row.image_url),
    width: row.image_width,
    height: row.image_height,
    cover:
      card && card.image_url !== row.image_url
        ? { src: fileOf(card.image_url), width: card.width, height: card.height }
        : undefined,
    alt: row.alt_text || row.title,
    title: row.title,
    slug: row.slug,
    category: row.categories.name,
    place: row.home_section,
    description: row.short_description || "",
  };
};

const projects = content.projects?.map(fromRow) || originals;

export const findProject = (slug) => {
  const original = originals.find((project) => project.slug === slug);
  return (
    projects.find((project) => project.slug === slug) ||
    projects.find((project) => project.category === original?.category) ||
    projects[0]
  );
};

export const shotOf = (project) => project.cover || project;

export default projects;
