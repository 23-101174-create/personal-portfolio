import { useLayoutEffect, useRef, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import Curtain from "../../components/Curtain/Curtain";
import Navbar from "../../components/Navbar/Navbar";
import Pill from "../../components/Pill/Pill";
import { Arrival, useSweep } from "../../components/Sweep/Sweep";
import useSmoothScroll from "../../hooks/useSmoothScroll";
import Footer from "../../sections/Footer/Footer";
import CaseHero from "../../sections/Case/CaseHero";
import ChapterNav from "../../sections/Case/ChapterNav";
import Brief from "../../sections/Case/Brief";
import Research from "../../sections/Case/Research";
import Reference from "../../sections/Case/Reference";
import Identity from "../../sections/Case/Identity";
import Process from "../../sections/Case/Process";
import Outcome from "../../sections/Case/Outcome";
import NextChapter from "../../sections/Case/NextChapter";
import projects, { shotOf } from "../../data/projects";
import details, { imagesOf } from "../../data/details";
import "./CaseStudy.css";

const kinds = { Branding: "brand", "Web Design": "web", "UI/UX Design": "ui", "3D Modeling & Art": "3d" };
const processTitles = { brand: "Applications", web: "The pages", ui: "The screens", "3d": "Camera angles" };
const pad = (n) => String(n).padStart(2, "0");

function CaseStudy() {
  const lenis = useSmoothScroll();
  const { slug } = useParams();
  const { state } = useLocation();
  const swept = Boolean(state?.swept);
  const art = useRef(null);
  const [target, setTarget] = useState(null);
  const [landed, setLanded] = useState(!swept);
  const [sweepLayer, startSweep] = useSweep();
  const index = projects.findIndex((project) => project.slug === slug);
  const project = projects[index];

  useLayoutEffect(() => {
    if (!swept) return;
    if (!art.current) {
      setLanded(true);
      return;
    }
    const box = art.current.getBoundingClientRect();
    setTarget({ left: box.left, top: box.top, width: box.width, height: box.height });
  }, [swept]);

  if (!project) {
    return (
      <main className="case">
        <Curtain />
        <Navbar lenis={lenis} />
        <section className="case-missing">
          <h1>This case study doesn't exist.</h1>
          <p>Have a look at the projects instead.</p>
          <Pill text="See all projects" to="/projects" arrow="right" />
        </section>
        <Footer />
      </main>
    );
  }

  const shot = shotOf(project);
  const info = details[project.slug] || {};
  const kind = kinds[project.category] || "ui";
  const logo = (info.gallery || []).find((item) => item.logo);
  const rest = imagesOf(project, info).filter((image) => !image.logo);
  const final = rest.find((image) => image.final) ||
    rest[rest.length - 1] || { ...shot, caption: project.title };
  const process = rest.filter((image) => image !== final);
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const number = `${pad(index + 1)} / ${pad(projects.length)}`;

  const chapters = [
    ["brief", "Brief"],
    info.research && ["research", "Research"],
    info.reference && ["reference", "Reference"],
    (logo || info.palette) && ["identity", "Identity"],
    process.length > 0 && ["process", processTitles[kind]],
    ["outcome", "Result"],
  ].filter(Boolean);
  const numberOf = (id) => pad(chapters.findIndex(([chapter]) => chapter === id) + 1);

  const blocks = [
    ["The project", info.what],
    ["Why I made it", info.why],
    ["Who it's for", info.audience],
  ].filter(([, text]) => text);
  const facts = [
    ["Category", project.category],
    ...(info.facts || []),
    ["Made by", "Rawda Ehab"],
    ["Project", number],
  ];

  return (
    <main className="case">
      <Curtain still={swept} />
      <Navbar lenis={lenis} />
      {swept && !landed && <Arrival shot={shot} target={target} onLand={() => setLanded(true)} />}
      {sweepLayer}

      <CaseHero
        ref={art}
        project={project}
        shot={shot}
        number={number}
        intro={info.intro || `A closer look at how ${project.title} came together.`}
        swept={swept}
        landed={landed}
      />
      <ChapterNav chapters={chapters} lenis={lenis} />

      <Brief number={numberOf("brief")} lead={project.description} blocks={blocks} facts={facts} />
      {info.research && <Research number={numberOf("research")} research={info.research} />}
      {info.reference && <Reference number={numberOf("reference")} image={info.reference} />}
      {(logo || info.palette) && <Identity number={numberOf("identity")} logo={logo} info={info} />}
      {process.length > 0 && (
        <Process number={numberOf("process")} title={processTitles[kind]} kind={kind} images={process} />
      )}
      <Outcome number={numberOf("outcome")} image={final} text={info.outcome || project.description} />
      <NextChapter project={project} prev={prev} next={next} onGo={startSweep} />
      <Footer />
    </main>
  );
}

export default CaseStudy;
