import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Pit from "../../components/Pit/Pit";
import Shape from "../../components/Shape/Shape";
import Star3D from "../../components/Star3D/Star3D";
import "./Services.css";

const services = [
  {
    title: "UI/UX Design",
    text: "Creating intuitive, visually engaging digital experiences through research, wireframing, prototyping, and thoughtful interface design.",
    tags: ["Wireframing", "Prototyping", "User Flows", "Interfaces"],
  },
  {
    title: "Web Design",
    text: "Designing expressive, responsive websites with strong visual identities and clear user experiences.",
    tags: ["Responsive", "Landing Pages", "WordPress"],
  },
  {
    title: "Front-End Development",
    text: "Transforming creative concepts into functional and interactive digital experiences.",
    tags: ["React", "JavaScript", "HTML & CSS", "Motion"],
  },
  {
    title: "Visual Identity",
    text: "Developing distinctive visual identities through typography, color, graphic elements, and cohesive design systems.",
    tags: ["Logos", "Typography", "Color", "Posters"],
  },
  {
    title: "3D Design",
    text: "Building products, scenes and playful mockups in Blender that bring brands and interfaces to life.",
    tags: ["Blender", "Products", "Scenes", "Mockups"],
  },
];

const pairs = [services.slice(0, 2), services.slice(2, 4), services.slice(4)];

function Card({ service, side, pair, progress }) {
  const start = 0.04 + pair * 0.32 + (side === "right" ? 0.02 : 0);
  const times = [start, start + 0.1, start + 0.22, start + 0.3];
  const y = useTransform(progress, times, ["115vh", "0vh", "0vh", "-135vh"]);
  const rotate = useTransform(progress, times, side === "left" ? [-14, -1.5, -1.5, 6] : [12, 1.5, 1.5, -6]);
  const items = service.tags.map((tag, i) => ({
    key: tag,
    className: `service-tag service-tag-${i % 2 ? "blue" : "pink"}`,
    content: tag,
  }));

  return (
    <motion.article className={`service service-${side}`} style={{ y, rotate }}>
      <h3>{service.title}</h3>
      <p>{service.text}</p>
      <Pit className="service-pit" items={items} boxed />
    </motion.article>
  );
}

function Services() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const { scrollYProgress: enter } = useScroll({ target: ref, offset: ["start end", "start start"] });
  const fill = useTransform(enter, [0.35, 0.95], ["0% 0%", "0% 100%"]);
  const starY = useTransform(enter, [0, 1], ["40vh", "0vh"]);
  const starScale = useTransform(scrollYProgress, [0, 0.1, 0.9, 1], [0.8, 1, 1, 0.85]);

  return (
    <section id="services" className="services" ref={ref}>
      <div className="services-sticky">
        <motion.h2 className="services-word" style={{ backgroundPosition: fill }}>
          services
        </motion.h2>

        <motion.div className="services-star" style={{ y: starY, scale: starScale }}>
          <Star3D progress={scrollYProgress} className="services-canvas" />
        </motion.div>

        <Shape kind="sparkle" color="var(--sorbet)" className="services-spark services-spark-1" />
        <Shape kind="sparkle" color="var(--sorbet)" className="services-spark services-spark-2" />
        <Shape kind="sparkle" color="var(--sorbet)" className="services-spark services-spark-3" />

        {pairs.map((pair, i) =>
          pair.map((service, j) => (
            <Card
              key={service.title}
              service={service}
              side={j ? "right" : "left"}
              pair={i}
              progress={scrollYProgress}
            />
          )),
        )}
      </div>
    </section>
  );
}

export default Services;
