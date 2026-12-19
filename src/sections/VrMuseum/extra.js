import { screens } from "../../data/campus";
import silverHome from "../../assets/vr/silverstar-home.webp";
import silverPink from "../../assets/vr/silverstar-pink.webp";
import silverRed from "../../assets/vr/silverstar-red.webp";
import batataStart from "../../assets/vr/batata-start.webp";
import batataStory from "../../assets/vr/batata-story.webp";
import jellyDash from "../../assets/vr/jelly-dash.webp";
import jellyLevels from "../../assets/vr/jelly-levels.webp";
import cibAtm from "../../assets/vr/cib-atm.webp";
import carScreen from "../../assets/vr/car-screen.webp";
import watchFace from "../../assets/vr/watch-face.webp";
import watchMusic from "../../assets/vr/watch-music.webp";
import watchApps from "../../assets/vr/watch-apps.webp";

const extra = [
  {
    slug: "campusconnect",
    title: "CampusConnect",
    category: "UI/UX Design",
    link: "/ux-case-study",
    overview: "A mobile app for finding study groups, events, clubs and opportunities on campus.",
    images: [screens.home, screens.welcome, screens.interests].map(({ name, ...image }) => ({ ...image, caption: name })),
  },
  {
    slug: "ya-batata",
    title: "Ya Me'assela Ya Batata",
    category: "UI/UX Design",
    overview:
      "A mobile game set on the Nile corniche. Am Hassan sells sweet potatoes until the wind throws them everywhere, and he has to collect them fast.",
    images: [
      { src: batataStart, width: 446, height: 968, caption: "Start screen" },
      { src: batataStory, width: 552, height: 1194, caption: "The story" },
    ],
  },
  {
    slug: "jelly-dash",
    title: "Jelly Dash",
    category: "UI/UX Design",
    overview: "Two screens of an underwater mobile game, the start screen and the levels, from easy to hard.",
    images: [
      { src: jellyDash, width: 658, height: 1430, caption: "Start screen" },
      { src: jellyLevels, width: 542, height: 1180, caption: "Levels" },
    ],
  },
  {
    slug: "cib-atm",
    title: "CIB ATM",
    category: "UI/UX Design",
    overview:
      "The first screen of a CIB cash machine. It asks you to insert your card, with a language button and the help number always in reach.",
    images: [{ src: cibAtm, width: 984, height: 780, caption: "Insert your card" }],
  },
  {
    slug: "car-welcome-screen",
    title: "Car welcome screen",
    category: "UI/UX Design",
    overview: "A wide screen for a car dashboard that greets the driver by name.",
    images: [{ src: carScreen, width: 1150, height: 498, caption: "Welcome" }],
  },
  {
    slug: "smartwatch-screens",
    title: "Smartwatch screens",
    category: "UI/UX Design",
    overview: "Three screens for a smartwatch: the clock, the music player and the apps.",
    images: [
      { src: watchMusic, width: 187, height: 223, caption: "Music player" },
      { src: watchFace, width: 187, height: 223, caption: "Clock" },
      { src: watchApps, width: 187, height: 223, caption: "Apps" },
    ],
  },
  {
    slug: "silverstar-motors",
    title: "Silverstar Motors",
    category: "Web Design",
    overview: "A dark website for a car showroom, with pages that let you see each car in its available colors.",
    images: [
      { src: silverHome, width: 1144, height: 732, caption: "Home page" },
      { src: silverPink, width: 986, height: 806, caption: "Available colors" },
      { src: silverRed, width: 1106, height: 872, caption: "Available colors" },
    ],
  },
];

export default extra;
