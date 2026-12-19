import content from "./content";

const row = content.profile?.[0];

const profile = {
  name: "Rawda Ehab",
  email: row ? row.email : "rawdaehab60@gmail.com",
  university: row?.university || "Egypt University of Informatics",
  intro:
    row?.intro ||
    "I'm Rawda Ehab, a creative designer and developer exploring the intersection of design, technology, and human experiences. I create thoughtful digital products, expressive visual identities, and interactive websites that combine creativity with purpose.",
  bio:
    row?.bio ||
    "I'm Rawda Ehab, a creative designer and developer studying at Egypt University of Informatics. I love exploring where design, technology and people meet. I design digital products, shape visual identities and build interactive websites that feel expressive and purposeful. My work mixes creativity, problem-solving and attention to detail, from the first idea to the final experience.",
  goal:
    row?.goal ||
    "My goal is to keep growing as a multidisciplinary designer, creating meaningful digital experiences that bring together thoughtful design, creativity and technology. I want to keep finding new ways to solve problems through design, and build things that make a real difference for the people who use them.",
  socials: content.socials?.map(({ platform, url }) => ({ name: platform, url })) || [
    { name: "GitHub", url: "https://github.com/23-101174-create" },
    { name: "LinkedIn", url: "https://www.linkedin.com/in/rawda-ehab-27b837285/" },
    { name: "Behance", url: "https://www.behance.net/rawdamohamed47" },
    { name: "YouTube", url: "https://www.youtube.com/@RawdaMohamed-20y" },
  ],
};

export default profile;
