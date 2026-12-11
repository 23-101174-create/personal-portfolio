import { useEffect, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Link, useLocation, useParams } from "react-router-dom";
import Curtain from "../../components/Curtain/Curtain";
import Navbar from "../../components/Navbar/Navbar";
import Magnet from "../../components/Magnet/Magnet";
import Pill from "../../components/Pill/Pill";
import Shape from "../../components/Shape/Shape";
import Tools from "../../components/Tools/Tools";
import { useSweep } from "../../components/Sweep/Sweep";
import useSmoothScroll from "../../hooks/useSmoothScroll";
import Footer from "../../sections/Footer/Footer";
import projects, { shotOf } from "../../data/projects";
import details, { imagesOf } from "../../data/details";
import stageBox from "../../data/stage";
import Arrow from "../../components/Arrow/Arrow";
import "./ProjectDetails.css";

const ease = [0.22, 1, 0.36, 1];
const pad = (n) => String(n).padStart(2, "0");

const rowsOf = (list) => {
  const rows = [];
  for (let i = 0; i < list.length; i += 2) rows.push(list.slice(i, i + 2));
  return rows;
};

const relatedOf = (project, info) => {
  const group = info.group || [];
  return projects
    .filter(
      (other) => other.category === project.category && other !== project && !group.includes(other.slug),
    )
    .slice(0, 3);
};

function Row({ images, start }) {
  const ratios = images.map((image) => image.width / image.height);
  const total = ratios.reduce((sum, ratio) => sum + ratio, 0);
  const single = images.length === 1;

  return (
    <div className={single ? "show-row show-row-single" : "show-row"}>
      {images.map((image, i) => (
        <motion.figure
          key={image.src}
          className="show-item"
          style={
            single
              ? { "--ratio": ratios[i], maxWidth: image.width * 1.5 }
              : { "--share": ratios[i] / total, "--count": images.length }
          }
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.25 }}
        >
          <motion.span
            className="show-frame"
            variants={{
              hidden: { clipPath: i % 2 ? "inset(100% 0 0 0 round 14px)" : "inset(0 100% 0 0 round 14px)" },
              shown: { clipPath: "inset(0% 0% 0% 0% round 14px)" },
            }}
            transition={{ duration: 1.1, delay: i * 0.15, ease: [0.76, 0, 0.24, 1] }}
          >
            <img
              src={image.src}
              alt={image.caption}
              width={image.width}
              height={image.height}
              loading="lazy"
            />
          </motion.span>
          <motion.figcaption
            variants={{ hidden: { y: 14, opacity: 0 }, shown: { y: 0, opacity: 1 } }}
            transition={{ duration: 0.6, delay: 0.5 + i * 0.15, ease }}
          >
            <b>{pad(start + i + 1)}</b> {image.caption}
          </motion.figcaption>
        </motion.figure>
      ))}
    </div>
  );
}

function Masked({ children, delay = 0 }) {
  return (
    <span className="details-mask">
      <motion.span
        variants={{ hidden: { y: "105%" }, shown: { y: 0 } }}
        transition={{ duration: 0.9, delay, ease }}
      >
        {children}
      </motion.span>
    </span>
  );
}

function ProjectDetails() {
  const lenis = useSmoothScroll();
  const { slug } = useParams();
  const { state } = useLocation();
  const flown = Boolean(state?.flown);
  const index = projects.findIndex((project) => project.slug === slug);
  const project = projects[index];
  const shot = project ? shotOf(project) : null;
  const [box, setBox] = useState(() => (shot ? stageBox(shot) : null));
  const { scrollY } = useScroll();
  const drift = useTransform(scrollY, [0, 700], [0, -90]);
  const ghost = useTransform(scrollY, [0, 700], [0, 160]);
  const [sweepLayer, startSweep] = useSweep();

  useEffect(() => {
    if (!shot) return;
    const resize = () => setBox(stageBox(shot));
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [shot]);

  if (!project) {
    return (
      <main className="details">
        <Curtain />
        <Navbar lenis={lenis} />
        <section className="details-missing">
          <h1>Hmm, that project isn't here.</h1>
          <p>It may have moved. Have a look at everything else instead.</p>
          <Pill text="See all projects" to="/projects" arrow="right" />
        </section>
        <Footer />
      </main>
    );
  }

  const info = details[project.slug] || {};
  const images = imagesOf(project, info);
  const rows = rowsOf(images);
  const related = relatedOf(project, info);
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const number = `${pad(index + 1)} / ${pad(projects.length)}`;
  const facts = [
    ["Category", project.category],
    ...(info.facts || []),
    ["Made by", "Rawda Ehab"],
    ["Project", number],
  ];
  const story = [
    ["What it is", info.what || project.description],
    ["Why I made it", info.why],
    ["Who it's for", info.audience],
  ].filter(([, text]) => text);

  return (
    <main className="details">
      <Curtain still={flown} />
      <Navbar lenis={lenis} />
      {sweepLayer}

      <section className="details-stage">
        <motion.span
          className="details-glow"
          aria-hidden="true"
          style={{ backgroundImage: `url(${shot.src})` }}
          initial={{ opacity: 0, scale: 1.35 }}
          animate={{ opacity: 1, scale: 1.15 }}
          transition={{ duration: 1.6, ease }}
        />
        <span className="details-edge" aria-hidden="true" />
        <motion.span
          className="details-ghost"
          aria-hidden="true"
          style={{ y: ghost }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, delay: 0.3, ease }}
        >
          {pad(index + 1)}
        </motion.span>

        <motion.img
          className="details-image"
          src={shot.src}
          alt={project.title}
          width={shot.width}
          height={shot.height}
          style={{ ...box, y: drift }}
          initial={flown ? false : { clipPath: "inset(100% 0 0 0 round 14px)" }}
          animate={{ clipPath: "inset(0% 0 0 0 round 14px)" }}
          transition={{ duration: 1.1, delay: 0.5, ease }}
        />

        <motion.div className="details-head" initial="hidden" animate="shown">
          <div className="details-tags">
            <Link to="/projects" className="details-back">
              <span>
                <Arrow dir="left" />
              </span>{" "}
              All projects
            </Link>
            <motion.span
              className="details-category"
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: -4 }}
              transition={{ type: "spring", bounce: 0.5, duration: 0.8, delay: 0.5 }}
            >
              {project.category}
            </motion.span>
          </div>
          <h1 className="details-title">
            <Masked delay={0.35}>{project.title}</Masked>
          </h1>
          <motion.span
            className="details-number"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.8, ease }}
          >
            {number}
          </motion.span>
        </motion.div>
      </section>

      {info.intro && (
        <motion.p
          className="details-intro"
          initial={{ clipPath: "inset(0 0 100% 0)", y: 30 }}
          whileInView={{ clipPath: "inset(0 0 0% 0)", y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease }}
        >
          {info.intro}
        </motion.p>
      )}

      <motion.section
        className="details-story"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.2 }}
      >
        <h2 className="details-heading">
          <Masked>The</Masked>
          <Masked delay={0.1}>
            <em>overview</em>
          </Masked>
        </h2>
        <div className="details-story-list">
          {story.map(([label, text], i) => (
            <motion.div
              key={label}
              className="details-story-item"
              variants={{ hidden: { x: 40, opacity: 0 }, shown: { x: 0, opacity: 1 } }}
              transition={{ duration: 0.7, delay: 0.2 + i * 0.12, ease }}
            >
              <h3>{label}</h3>
              <p>{text}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {(info.goals || info.role) && (
        <motion.section
          className="details-aims"
          initial="hidden"
          whileInView="shown"
          viewport={{ once: true, amount: 0.25 }}
        >
          {info.goals && (
            <div className="details-goals">
              <h2 className="details-small-title">Objectives</h2>
              <ol>
                {info.goals.map((goal, i) => (
                  <motion.li
                    key={goal}
                    variants={{ hidden: { y: 30, opacity: 0 }, shown: { y: 0, opacity: 1 } }}
                    transition={{ duration: 0.6, delay: 0.1 + i * 0.12, ease }}
                  >
                    <motion.span
                      className="details-goal-mark"
                      aria-hidden="true"
                      variants={{ hidden: { scale: 0, rotate: -90 }, shown: { scale: 1, rotate: 0 } }}
                      transition={{ type: "spring", bounce: 0.5, duration: 0.7, delay: 0.2 + i * 0.12 }}
                    >
                      {i + 1}
                    </motion.span>
                    <span>{goal}</span>
                  </motion.li>
                ))}
              </ol>
            </div>
          )}
          {info.role && (
            <motion.div
              className="details-role"
              variants={{
                hidden: { rotate: 4, y: 40, opacity: 0 },
                shown: { rotate: -1.5, y: 0, opacity: 1 },
              }}
              transition={{ type: "spring", bounce: 0.35, duration: 0.9, delay: 0.2 }}
            >
              <h2 className="details-small-title">My role</h2>
              <p>{info.role}</p>
            </motion.div>
          )}
        </motion.section>
      )}

      {info.concept && (
        <section className="details-concept">
          <motion.h2
            className="details-heading"
            initial="hidden"
            whileInView="shown"
            viewport={{ once: true, amount: 0.5 }}
          >
            <Masked>Concept &amp;</Masked>
            <Masked delay={0.1}>
              <em>key decisions</em>
            </Masked>
          </motion.h2>
          <ol className="details-concept-list">
            {info.concept.map(([title, text], i) => (
              <motion.li
                key={title}
                initial="hidden"
                whileInView="shown"
                viewport={{ once: true, amount: 0.6 }}
              >
                <motion.span
                  className="details-concept-line"
                  aria-hidden="true"
                  variants={{ hidden: { scaleX: 0 }, shown: { scaleX: 1 } }}
                  transition={{ duration: 0.9, ease }}
                />
                <span className="details-concept-num" aria-hidden="true">
                  {pad(i + 1)}
                </span>
                <motion.h3
                  variants={{ hidden: { x: -30, opacity: 0 }, shown: { x: 0, opacity: 1 } }}
                  transition={{ duration: 0.6, delay: 0.15, ease }}
                >
                  {title}
                </motion.h3>
                <motion.p
                  variants={{ hidden: { y: 16, opacity: 0 }, shown: { y: 0, opacity: 1 } }}
                  transition={{ duration: 0.6, delay: 0.25, ease }}
                >
                  {text}
                </motion.p>
              </motion.li>
            ))}
          </ol>
        </section>
      )}

      {info.tools && <Tools list={info.tools} />}

      <motion.section
        className="details-glance"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.3 }}
      >
        <h2 className="details-glance-title">At a glance</h2>
        <dl className="details-facts">
          {facts.map(([label, value], i) => (
            <motion.div
              key={label}
              variants={{ hidden: { y: 30, opacity: 0 }, shown: { y: 0, opacity: 1 } }}
              transition={{ duration: 0.6, delay: i * 0.07, ease }}
            >
              <dt>{label}</dt>
              <dd>{value}</dd>
            </motion.div>
          ))}
        </dl>
        {info.palette && (
          <div className="details-brand">
            <div>
              <p className="details-brand-label">Colours</p>
              <ul className="details-palette">
                {info.palette.map((hex, i) => (
                  <motion.li
                    key={hex}
                    style={{ "--swatch": hex }}
                    variants={{ hidden: { scaleY: 0 }, shown: { scaleY: 1 } }}
                    transition={{ duration: 0.7, delay: 0.3 + i * 0.1, ease }}
                  >
                    <span>{hex}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
            <div>
              <p className="details-brand-label">Logo font</p>
              <p className="details-font">{info.font}</p>
            </div>
          </div>
        )}
      </motion.section>

      {images.length > 0 && (
        <section className="details-show">
          <motion.h2
            className="details-heading"
            initial="hidden"
            whileInView="shown"
            viewport={{ once: true, amount: 0.5 }}
          >
            <Masked>The</Masked>
            <Masked delay={0.1}>
              <em>outcome</em>
            </Masked>
          </motion.h2>
          {info.outcome && <p className="details-outcome">{info.outcome}</p>}
          {info.links && (
            <div className="details-links">
              {info.links.map((link) => (
                <Magnet key={link.href}>
                  <Pill text={link.label} href={link.href} arrow="up-right" color="cream" />
                </Magnet>
              ))}
            </div>
          )}
          <div className="details-rows">
            {rows.map((row, i) => (
              <Row key={i} images={row} start={i * 2} />
            ))}
          </div>
        </section>
      )}

      <motion.section
        className="details-case"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.4 }}
      >
        <h2>
          <Masked>There's more</Masked>
          <Masked delay={0.12}>behind the design.</Masked>
        </h2>
        <motion.div
          className="details-case-cta"
          variants={{ hidden: { scale: 0, rotate: -10 }, shown: { scale: 1, rotate: 0 } }}
          transition={{ type: "spring", bounce: 0.45, duration: 0.9, delay: 0.4 }}
        >
          <Magnet>
            <Pill
              text="Explore Full Case Study"
              to={`/projects/${project.slug}/case-study`}
              arrow="up-right"
              onClick={(e) => startSweep(e, `/projects/${project.slug}/case-study`, shot)}
            />
          </Magnet>
        </motion.div>
        <span className="details-case-spark" aria-hidden="true">
          <Shape kind="sparkle" color="var(--milkshake)" />
        </span>
      </motion.section>

      {related.length > 0 && (
        <section className="details-related">
          <h2 className="details-related-title">You might also like</h2>
          <ul className="details-related-list">
            {related.map((other, i) => {
              const thumb = shotOf(other);
              return (
                <motion.li
                  key={other.slug}
                  style={{ "--ratio": thumb.width / thumb.height }}
                  initial={{ y: 60, opacity: 0 }}
                  whileInView={{ y: 0, opacity: 1 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.8, delay: i * 0.12, ease }}
                >
                  <Link to={`/projects/${other.slug}`} className="related-link">
                    <span className="related-frame">
                      <img
                        src={thumb.src}
                        alt={other.title}
                        width={thumb.width}
                        height={thumb.height}
                        loading="lazy"
                      />
                    </span>
                    <span className="related-meta">
                      <span>{other.category}</span>
                      <span>{pad(projects.indexOf(other) + 1)}</span>
                    </span>
                    <span className="related-title">
                      {other.title}{" "}
                      <span aria-hidden="true">
                        <Arrow dir="up-right" />
                      </span>
                    </span>
                  </Link>
                </motion.li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="details-next">
        <Link to={`/projects/${prev.slug}`} className="details-prev">
          <span className="details-prev-arrow" aria-hidden="true">
            <Arrow dir="left" />
          </span>
          <span>
            <span className="details-prev-label">Previous</span>
            <span className="details-prev-title">{prev.title}</span>
          </span>
        </Link>
        <p className="details-next-label">Next up</p>
        <Link to={`/projects/${next.slug}`} className="details-next-link">
          <span className="details-next-title">{next.title}</span>
          <img
            src={shotOf(next).src}
            alt=""
            width={shotOf(next).width}
            height={shotOf(next).height}
            loading="lazy"
          />
          <span className="details-next-spark" aria-hidden="true">
            <Shape kind="sparkle" color="var(--milkshake)" />
          </span>
        </Link>
      </section>

      <Footer />
    </main>
  );
}

export default ProjectDetails;
