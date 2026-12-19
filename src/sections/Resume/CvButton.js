import Arrow from "../../components/Arrow/Arrow";
import resume from "../../data/resume";
import "../../components/Pill/Pill.css";
import "./CvButton.css";

function Icon() {
  return (
    <svg className="cv-get-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path className="cv-get-doc" pathLength="1" d="M6.5 3.5h7l4 4v13h-11z" />
      <path className="cv-get-fold" pathLength="1" d="M13.5 3.5v4h4" />
      <g className="cv-get-arrow">
        <path d="M12 5.5v10" />
        <path d="M8.4 12.2 12 15.8l3.6-3.6" />
      </g>
    </svg>
  );
}

function Label({ text }) {
  return (
    <span className="cv-get-label">
      <span>{text}</span>
      <span aria-hidden="true">{text}</span>
    </span>
  );
}

export function CvView() {
  if (!resume.cv) return null;
  return (
    <a className="pill-btn pill-btn-dark" href={resume.cv} target="_blank" rel="noreferrer">
      <span className="pill-fill" aria-hidden="true" />
      <span className="pill-label">
        <span>View CV</span>
        <span aria-hidden="true">View CV</span>
      </span>
      <span className="pill-arrow" aria-hidden="true">
        <span>
          <Arrow dir="up-right" />
        </span>
        <span>
          <Arrow dir="up-right" />
        </span>
      </span>
    </a>
  );
}

function CvButton() {
  if (!resume.cv) {
    return (
      <span className="cv-get is-off" aria-disabled="true">
        <Icon />
        <span className="cv-get-label">
          <span>Download CV</span>
        </span>
        <span className="cv-get-soon">PDF soon</span>
      </span>
    );
  }

  return (
    <a className="cv-get" href={resume.download} download={resume.file}>
      <span className="cv-get-paper" aria-hidden="true" />
      <Label text="Download CV" />
      <Icon />
    </a>
  );
}

export default CvButton;
