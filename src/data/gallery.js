import content from "./content";
import projects, { shotOf } from "./projects";
import details, { imagesOf } from "./details";

const extras = {
  mimix: ["Subway posters", "Bus ad"],
};

const order = content.categories?.map((row) => row.name) || ["Branding", "UI/UX Design", "Web Design", "3D Modeling & Art"];

const pieceOf = (project, image, caption = "") => ({
  src: image.src,
  width: image.width,
  height: image.height,
  caption,
  slug: project.slug,
  title: project.title,
  category: project.category,
});

const rank = (name) => (order.includes(name) ? order.indexOf(name) : order.length);
const names = [...new Set(projects.map((project) => project.category))].sort((a, b) => rank(a) - rank(b));

let count = 0;

const areas = names.map((name) => ({
  name,
  pieces: projects
    .filter((project) => project.category === name)
    .flatMap((project) => {
      const main =
        name.startsWith("3D") || project.cover?.width > project.width ? shotOf(project) : project;
      const more = imagesOf(project, details[project.slug]).filter((image) =>
        (extras[project.slug] || []).includes(image.caption),
      );
      return [pieceOf(project, main), ...more.map((image) => pieceOf(project, image, image.caption))];
    })
    .map((piece) => ({ ...piece, id: count++ })),
}));

export const pieces = areas.flatMap((area) => area.pieces);

export default areas;
