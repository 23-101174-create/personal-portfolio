import { shotOf } from "../../data/projects";
import "./Thumb.css";

function Thumb({ project, className = "" }) {
  const shot = shotOf(project);
  return (
    <span className={`thumb ${className}`} style={{ aspectRatio: `${shot.width} / ${shot.height}` }}>
      <img
        src={shot.src}
        alt={project.title}
        width={shot.width}
        height={shot.height}
        loading="lazy"
        draggable="false"
      />
    </span>
  );
}

export default Thumb;
