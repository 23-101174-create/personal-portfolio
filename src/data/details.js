import content, { fileOf } from "./content";
import projects, { shotOf } from "./projects";
import stories from "./stories";
import car1 from "../assets/images/3d/car-1.jpg";
import car3 from "../assets/images/3d/car-3.jpg";
import car4 from "../assets/images/3d/car-4.jpg";
import house2 from "../assets/images/3d/house-2.jpg";
import house3 from "../assets/images/3d/house-3.jpg";
import house4 from "../assets/images/3d/house-4.jpg";
import house5 from "../assets/images/3d/house-5.jpg";
import house6 from "../assets/images/3d/house-6.jpg";
import house7 from "../assets/images/3d/house-7.jpg";
import booth2 from "../assets/images/3d/booth-2.jpg";
import booth3 from "../assets/images/3d/booth-3.jpg";
import boothFocus from "../assets/images/3d/booth-focus.jpg";
import robotReference from "../assets/images/3d/robot-reference.jpg";
import carCover from "../assets/images/3d/car-cover.jpg";
import houseCover from "../assets/images/3d/house-cover.jpg";
import boothCover from "../assets/images/3d/booth-cover.jpg";
import beautyLaptop from "../assets/images/details/beauty-laptop.png";
import egyptLaptop from "../assets/images/details/egypt-laptop.png";
import fruzzyLaptop from "../assets/images/details/fruzzy-laptop.png";
import gounaCapGrey from "../assets/images/details/gouna-cap-grey.jpg";
import gounaPoster from "../assets/images/details/gouna-poster.jpg";
import mimixResearch from "../assets/images/details/mimix-research.jpg";
import mimixType from "../assets/images/details/mimix-type.jpg";
import mimixLogo from "../assets/images/details/mimix-04.jpg";
import mimixProducts from "../assets/images/details/mimix-05.jpg";
import mimixPackaging from "../assets/images/details/mimix-06.jpg";
import mimixSubway from "../assets/images/details/mimix-08.jpg";
import mimixBus from "../assets/images/details/mimix-10.jpg";
import mimixWear from "../assets/images/details/mimix-11.jpg";
import mimixPins from "../assets/images/details/mimix-12.jpg";
import fruzzyDeals from "../assets/images/details/fruzzy-deals.png";
import fruzzyStory from "../assets/images/details/fruzzy-story.png";
import fruzzyFamily from "../assets/images/details/fruzzy-family.png";
import spotifyPlaylist from "../assets/images/details/spotify-playlist.png";
import grillsAbout from "../assets/images/details/grills-about.png";
import beautyProducts from "../assets/images/details/beauty-products.png";
import egyptGame from "../assets/images/details/egypt-game.png";
import egyptContact from "../assets/images/details/egypt-contact.png";
import egyptAbout from "../assets/images/details/egypt-about.png";
import egyptPlaces from "../assets/images/details/egypt-places.png";
import geniusesPencils from "../assets/images/details/geniuses-pencils.png";
import geniusesSpell from "../assets/images/details/geniuses-spell.png";
import geniusesCount from "../assets/images/details/geniuses-count.png";
import geniusesHello from "../assets/images/details/geniuses-hello.png";

const gouna = [
  { src: gounaCapGrey, width: 1600, height: 1066, caption: "Cap, grey version" },
  { project: "el-gouna-cap", caption: "Cap" },
  { project: "el-gouna-billboard", caption: "Billboard" },
  { project: "el-gouna-frame", caption: "Framed poster" },
  { src: gounaPoster, width: 1400, height: 932, caption: "Street poster", final: true },
];

const gounaGroup = ["el-gouna-cap", "el-gouna-billboard", "el-gouna-frame"];
const egyptGroup = ["egypt-wonders-tours", "book-your-trip"];
const salonGroup = ["beauty-salon-business-cards", "beauty-salon-card-mockup"];

const egypt = [
  { project: "egypt-wonders-tours", caption: "Home page" },
  { src: egyptAbout, width: 683, height: 241, caption: "About Egypt" },
  { src: egyptPlaces, width: 336, height: 298, caption: "Destinations" },
  { src: egyptGame, width: 693, height: 394, caption: "Hieroglyph name game" },
  { project: "book-your-trip", caption: "Booking page" },
  { src: egyptContact, width: 698, height: 510, caption: "Contact page" },
  { src: egyptLaptop, width: 938, height: 636, caption: "On a laptop", final: true },
];

const salon = [
  { project: "beauty-salon-business-cards", caption: "Business cards" },
  { project: "beauty-salon-card-mockup", caption: "Front and back" },
];

const extras = {
  mimix: {
    intro: "Rebranding a local brand: a new identity for MIMIX toffee, from the logo to the packaging.",
    what: "MIMIX is a toffee line by Edita Food Industries, one of the big snack names in the Middle East. Its best known product is Caramelo, a soft and chewy caramel toffee.",
    why: "The project was about rebranding a local brand, so I picked a sweet people already know and gave it a bolder, more playful look.",
    audience:
      "Children and adults alike, anyone looking for a sweet treat on the go or something to share with family and friends.",
    outcome:
      "A complete identity that works everywhere the brand shows up: the logo and its variations, the products and packaging, a billboard, posters, a bus wrap and giveaways.",
    facts: [
      ["Project type", "Academic project"],
      ["Course", "Game UI/UX, Level III"],
      ["Year", "2023 / 2024"],
      ["University", "Egypt University of Informatics"],
    ],
    research: {
      src: mimixResearch,
      width: 1600,
      height: 899,
      points: [
        "MIMIX Toffee is a product line by Edita Food Industries, one of the leading snack makers in the Middle East.",
        "Its standout product is Caramelo, a soft and chewy toffee with a smooth caramel flavour.",
        "It's made for children and adults alike, packed for snacking on the go and for sharing.",
        "Edita mixes traditional confectionery craft with modern production, which keeps MIMIX strong in Egypt and the region.",
      ],
    },
    palette: ["#FDE2DE", "#EF4D71", "#EE304D", "#F59DC0"],
    font: "Super Basic Regular",
    type: { src: mimixType, width: 560, height: 322 },
    variations: "Besides the main pink logo, the identity has blue, purple and green versions of it.",
    gallery: [
      { src: mimixLogo, width: 1700, height: 1349, caption: "Logo and its variations", logo: true },
      { src: mimixProducts, width: 1595, height: 1161, caption: "Products" },
      { src: mimixPackaging, width: 980, height: 1143, caption: "Packaging" },
      { project: "mimix", original: true, caption: "Poster" },
      { src: mimixSubway, width: 1700, height: 1224, caption: "Subway posters" },
      { src: mimixBus, width: 1512, height: 850, caption: "Bus ad", final: true },
      { src: mimixWear, width: 723, height: 1131, caption: "Giveaways" },
      { src: mimixPins, width: 1066, height: 1308, caption: "Giveaways" },
    ],
  },
  "el-gouna-cap": { group: gounaGroup, gallery: gouna },
  "el-gouna-billboard": { group: gounaGroup, gallery: gouna },
  "el-gouna-frame": { group: gounaGroup, gallery: gouna },
  "egypt-wonders-tours": { group: egyptGroup, gallery: egypt },
  "book-your-trip": { group: egyptGroup, gallery: egypt },
  "beauty-salon-business-cards": { group: salonGroup, gallery: salon },
  "beauty-salon-card-mockup": { group: salonGroup, gallery: salon },
  fruzzy: {
    gallery: [
      { project: "fruzzy", caption: "Home page" },
      { src: fruzzyDeals, width: 616, height: 280, caption: "Sweet deals" },
      { src: fruzzyStory, width: 522, height: 344, caption: "How Fruzzy began" },
      { src: fruzzyFamily, width: 498, height: 309, caption: "Join the Fruzzy family" },
      { src: fruzzyLaptop, width: 944, height: 641, caption: "On a laptop", final: true },
    ],
  },
  "beauty-store": {
    gallery: [
      { project: "beauty-store", caption: "Landing page" },
      { src: beautyProducts, width: 505, height: 555, caption: "Featured products" },
      { src: beautyLaptop, width: 881, height: 584, caption: "On a laptop", final: true },
    ],
  },
  "little-geniuses-world": {
    gallery: [
      { src: geniusesHello, width: 669, height: 417, caption: "Meet the guide" },
      { src: geniusesPencils, width: 660, height: 413, caption: "Choose a game" },
      { src: geniusesSpell, width: 345, height: 215, caption: "Spelling game" },
      { src: geniusesCount, width: 402, height: 253, caption: "Counting game" },
    ],
  },
  spotify: {
    gallery: [{ src: spotifyPlaylist, width: 643, height: 362, caption: "Playlist page" }],
  },
  "grills-and-casseroles": {
    gallery: [{ src: grillsAbout, width: 404, height: 274, caption: "About us" }],
  },
  "car-game": {
    gallery: [
      { project: "car-game", original: true, caption: "Studio render" },
      { src: carCover, width: 2402, height: 900, caption: "All the angles together" },
      { src: car1, width: 1600, height: 900, caption: "Front" },
      { src: car3, width: 1600, height: 900, caption: "Three-quarter view" },
      { src: car4, width: 1600, height: 900, caption: "Side view", final: true },
    ],
  },
  "game-house": {
    gallery: [
      { project: "game-house", original: true, caption: "Studio render" },
      { src: houseCover, width: 2402, height: 900, caption: "All the angles together" },
      { src: house7, width: 1600, height: 900, caption: "Front" },
      { src: house6, width: 1600, height: 900, caption: "Front left" },
      { src: house2, width: 1600, height: 900, caption: "Front right" },
      { src: house3, width: 1600, height: 900, caption: "Right side" },
      { src: house4, width: 1600, height: 900, caption: "Back corner" },
      { src: house5, width: 1600, height: 900, caption: "From above", final: true },
    ],
  },
  "exhibition-booth": {
    gallery: [
      { project: "exhibition-booth", original: true, caption: "Studio render" },
      { src: boothCover, width: 2402, height: 900, caption: "All the angles together" },
      { src: booth2, width: 1600, height: 900, caption: "Front left" },
      { src: booth3, width: 1600, height: 900, caption: "Side view" },
      { src: boothFocus, width: 1600, height: 900, caption: "Close-up with depth of field", final: true },
    ],
  },
  robot: {
    reference: { src: robotReference, width: 740, height: 740 },
    gallery: [{ project: "robot", original: true, caption: "Studio render", final: true }],
  },
  drone: {
    gallery: [{ project: "drone", original: true, caption: "Studio render", final: true }],
  },
  "glass-perfume": {
    gallery: [{ project: "glass-perfume", original: true, caption: "Product shot", final: true }],
  },
};

export const imagesOf = (project, info) =>
  (info.gallery || [])
    .map((item) => {
      if (!item.project) return item;
      const source = projects.find((other) => other.slug === item.project);
      const shot = item.original ? source : shotOf(source);
      return {
        src: shot.src,
        width: shot.width,
        height: shot.height,
        caption: item.caption,
        final: item.final,
      };
    })
    .filter((image) => image.src !== shotOf(project).src);

const filled = (list) => (list?.length ? list : undefined);

const fromRow = (row) => {
  const { typography, links = [], ...rest } = row.case_study || {};
  const more = [
    { label: "See it live", href: row.live_url },
    { label: "See the code", href: row.github_url },
    { label: "See more", href: row.external_url },
  ].filter((link) => link.href && !links.some((other) => other.href === link.href));
  const own = stories[row.slug];
  const tools = row.project_tools
    .map((item) => item.tools)
    .sort((a, b) => a.display_order - b.display_order)
    .map((tool) => tool.slug);
  const series = row.series && content.projects.filter((other) => other.series === row.series);

  return {
    ...rest,
    intro: row.intro,
    what: row.overview,
    why: row.purpose,
    audience: row.target_audience,
    role: row.role,
    outcome: row.outcome,
    goals: filled(row.goals),
    links: filled([...links, ...more]),
    group: series?.map((other) => other.slug),
    tools: own && !own.tools && tools.length < 2 ? undefined : filled(tools),
    type: typography && { ...typography, src: fileOf(typography.src) },
    research: rest.research && { ...rest.research, src: fileOf(rest.research.src) },
    reference: rest.reference && { ...rest.reference, src: fileOf(rest.reference.src) },
    gallery: [...row.project_images]
      .sort((a, b) => a.display_order - b.display_order)
      .map((image) => ({
        src: fileOf(image.image_url),
        width: image.width,
        height: image.height,
        caption: image.caption || row.title,
        final: image.is_final,
        logo: Boolean(rest.palette) && /^logo/i.test(image.caption),
      })),
  };
};

const details = content.projects
  ? Object.fromEntries(content.projects.map((row) => [row.slug, fromRow(row)]))
  : Object.fromEntries(
      projects.map((project) => [project.slug, { ...stories[project.slug], ...extras[project.slug] }]),
    );

export default details;
