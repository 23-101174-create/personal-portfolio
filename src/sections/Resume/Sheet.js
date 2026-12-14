import { useLayoutEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import Arrow from "../../components/Arrow/Arrow";
import eui from "../../assets/images/eui-logo.png";
import profile from "../../data/profile";
import resume from "../../data/resume";
import Portrait from "./Portrait";
import "./Sheet.css";

const { internship, campus, simulation, school } = resume;

function Block({ title, children, className = "" }) {
  return (
    <section className={`cv-block ${className}`}>
      <h2 className="cv-block-title">{title}</h2>
      <div className="cv-block-body">{children}</div>
    </section>
  );
}

function Practised({ items }) {
  return (
    <p className="cv-practised">
      <span>Practised</span>
      {items.join(" / ")}
    </p>
  );
}

function Masthead() {
  return (
    <header className="cv-head">
      <div className="cv-head-top">
        <span>Resume</span>
        <span>{resume.title}</span>
        <span>{resume.place}</span>
      </div>
      <div className="cv-head-main">
        <h2 className="cv-head-name">
          <span>Rawda</span>
          <span className="cv-head-last">
            Ehab
            <span className="cv-head-role">ui/ux designer</span>
          </span>
        </h2>
        <Portrait className="cv-head-photo" />
      </div>
      <dl className="cv-head-facts">
        <div>
          <dt>Studying at</dt>
          <dd>{school.place}</dd>
        </div>
        <div>
          <dt>Working across</dt>
          <dd>UI/UX, branding, web &amp; 3D</dd>
        </div>
        <div>
          <dt>Contact</dt>
          <dd className="cv-head-contact">
            <a className="cv-link" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            <a className="cv-link" href={`tel:${resume.phone.replace(/\s/g, "")}`}>
              {resume.phone}
            </a>
          </dd>
        </div>
        <div>
          <dt>Find me on</dt>
          <dd className="cv-head-socials">
            {profile.socials.map((social) => (
              <a key={social.name} className="cv-link" href={social.url} target="_blank" rel="noreferrer">
                {social.name}
              </a>
            ))}
          </dd>
        </div>
      </dl>
    </header>
  );
}

function Profile() {
  return (
    <Block title="Profile">
      <p className="cv-profile">{resume.profile}</p>
      <ul className="cv-focus">
        {resume.focus.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Block>
  );
}

function Experience() {
  return (
    <Block title="Experience">
      <article className="cv-entry">
        <div className="cv-entry-meta">
          <span className="cv-date">{internship.when}</span>
          <span>Internship</span>
        </div>
        <div className="cv-entry-body">
          <h3 className="cv-entry-title">{internship.role}</h3>
          <p className="cv-entry-place">{internship.place}</p>
          <p>{internship.about}</p>
          <ul className="cv-list">
            {internship.did.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <Practised items={internship.learned} />
        </div>
      </article>
      <article className="cv-entry cv-entry-sub">
        <div className="cv-entry-meta">
          <span className="cv-date">{campus.when}</span>
        </div>
        <div className="cv-entry-body">
          <h3 className="cv-entry-title">{campus.place}</h3>
          <p className="cv-entry-place">{campus.role}</p>
          <p>{campus.about}</p>
          <ul className="cv-list">
            {campus.did.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <Practised items={campus.learned} />
          <Link to="/ux-case-study" className="cv-link cv-link-go">
            Read the case study <Arrow dir="up-right" />
          </Link>
        </div>
      </article>
      <article className="cv-entry cv-entry-sub">
        <div className="cv-entry-meta">
          <span className="cv-date">{simulation.when}</span>
          <span>Internship</span>
        </div>
        <div className="cv-entry-body">
          <h3 className="cv-entry-title">{simulation.role}</h3>
          <p className="cv-entry-place">{simulation.place}</p>
          <p>{simulation.about}</p>
        </div>
      </article>
    </Block>
  );
}

function Education() {
  return (
    <Block title="Education">
      <article className="cv-entry">
        <div className="cv-entry-meta">
          <span className="cv-date">{school.when}</span>
          <img className="cv-school-logo" src={eui} alt="" width="256" height="373" loading="lazy" />
        </div>
        <div className="cv-entry-body">
          <h3 className="cv-entry-title">{school.place}</h3>
          <p className="cv-entry-place">
            {school.role}
            <br />
            {school.major}
          </p>
          <p>
            {school.status}. {school.about}
          </p>
          <p className="cv-list-title">Course projects</p>
          <ul className="cv-list">
            {school.did.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </article>
    </Block>
  );
}

function Skills() {
  return (
    <Block title="Skills" className="cv-block-skills">
      <div className="cv-skills">
        {resume.skills.map((group) => (
          <div key={group.name} className="cv-skill">
            <h3>{group.name}</h3>
            <ul>
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Block>
  );
}

function Tools() {
  return (
    <Block title="Tools">
      <div className="cv-tools">
        {resume.tools.map((group) => (
          <div key={group.name} className="cv-tool-row">
            <h3>{group.name}</h3>
            <ul>
              {group.items.map(({ name, Icon, mark }) => (
                <li key={name}>
                  {Icon ? <Icon aria-hidden="true" /> : <span className="cv-tool-mark">{mark}</span>}
                  {name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Block>
  );
}

function Languages() {
  return (
    <Block title="Languages">
      <ul className="cv-languages">
        {resume.languages.map((language) => (
          <li key={language.name}>
            <span>{language.name}</span>
            {language.level}
          </li>
        ))}
      </ul>
    </Block>
  );
}

function Work() {
  return (
    <Block title="Selected work">
      <ol className="cv-work">
        {resume.work.map((item) => (
          <li key={item.to}>
            <Link to={item.to} className="cv-work-row">
              <span className="cv-work-title">{item.title}</span>
              <span className="cv-work-kind">{item.kind}</span>
              <span className="cv-work-arrow" aria-hidden="true">
                <Arrow />
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <Link to="/projects" className="cv-link cv-link-go">
        See all projects <Arrow />
      </Link>
    </Block>
  );
}

function Signature() {
  return (
    <footer className="cv-sign">
      <div className="cv-sign-mark">
        <p className="cv-sign-name">Rawda Ehab</p>
        <p className="cv-sign-note">Thanks for reading</p>
      </div>
      <a className="cv-link" href={`mailto:${profile.email}`}>
        {profile.email}
      </a>
    </footer>
  );
}

function Sheet({ fold }) {
  const ref = useRef(null);
  const [reach, setReach] = useState(600);
  const { scrollY } = useScroll();
  const progress = useTransform(scrollY, [0, reach], [0, 1]);
  const scale = useTransform(progress, [0, 1], [0.4, 1]);
  const turn = useTransform(progress, [0, 0.8], [-3, 0]);
  const tilt = useTransform(progress, [0.06, 0.92], [-76, 0]);
  const back = useTransform(tilt, (t) => -2 * t);
  const shadeBack = useTransform(tilt, [-76, 0], [0.55, 0]);
  const shadeFront = useTransform(tilt, [-76, 0], [0.16, 0]);
  const rest = useTransform(progress, [0.7, 1], [0, 1]);

  useLayoutEffect(() => {
    const measure = () => {
      if (!ref.current) return;
      const top = ref.current.getBoundingClientRect().top + window.scrollY;
      setReach(Math.max(240, top - window.innerHeight * 0.06));
    };
    measure();
    if (document.fonts) document.fonts.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return (
    <div className={fold ? "cv-stage is-folding" : "cv-stage"} ref={ref}>
      <motion.article
        className="cv-sheet"
        aria-label="Resume of Rawda Ehab"
        style={fold ? { scale, rotate: turn } : undefined}
        initial={fold ? false : { opacity: 0, y: 40 }}
        animate={fold ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="cv-panel cv-panel-head">
          <Masthead />
        </div>
        <motion.div className="cv-fold" style={fold ? { rotateX: tilt } : undefined}>
          <div className="cv-panel">
            <Profile />
            {fold && <motion.span className="cv-shade" style={{ opacity: shadeBack }} />}
          </div>
          <motion.div className="cv-fold" style={fold ? { rotateX: back } : undefined}>
            <div className="cv-panel">
              <Experience />
              {fold && <motion.span className="cv-shade" style={{ opacity: shadeFront }} />}
            </div>
            <motion.div className="cv-fold cv-fold-last" style={fold ? { rotateX: tilt, opacity: rest } : undefined}>
              <div className="cv-panel cv-panel-end">
                <Education />
                <Skills />
                <Tools />
                <Languages />
                <Work />
                <Signature />
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.article>
    </div>
  );
}

export default Sheet;
