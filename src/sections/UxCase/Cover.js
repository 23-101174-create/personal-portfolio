import { overview, screens } from "../../data/campus";
import { Mask, Phone } from "./bits";
import useStep from "./useStep";
import "./Cover.css";

function Cover() {
  const [ref, step] = useStep(3);

  return (
    <section className={`ux-cover is-step-${step}`} id="overview" ref={ref}>
      <div className="ux-cover-stage">
        <div className="ux-cover-sheet">
          <h1 aria-label="Good connections start here.">
            <span className="ux-cover-good">
              <Mask delay={0.5}>Good</Mask>
            </span>
            <span className="ux-cover-connect">
              <Mask delay={0.6}>Connect</Mask>
            </span>
            <img src={screens.home.src} alt="" />
            <span className="ux-cover-ons">
              <Mask delay={0.7}>ons</Mask>
            </span>
            <span className="ux-cover-start">
              <Mask delay={0.8}>start here.</Mask>
            </span>
          </h1>
          <p className="ux-cover-intro">
            <strong>CampusConnect</strong> is a UX and UI case study from my internship at Cyshield, about one
            thing: finding a study group.
          </p>
        </div>

        <div className="ux-cover-left">
          <h2>One campus app</h2>
          <p>
            {overview.platform.join(", ")} and study groups, in one mobile application for university
            students.
          </p>
        </div>
        <div className="ux-cover-phone">
          <Phone screen={screens.home} />
          <span className="ux-cover-ring" />
        </div>
        <div className="ux-cover-right">
          <h2>One problem in focus</h2>
          <p>{overview.text}</p>
        </div>
      </div>
    </section>
  );
}

export default Cover;
