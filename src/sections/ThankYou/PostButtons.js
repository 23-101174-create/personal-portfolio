import { useNavigate } from "react-router-dom";
import Magnet from "../../components/Magnet/Magnet";
import projects, { shotOf } from "../../data/projects";
import Arrow from "../../components/Arrow/Arrow";

const previews = ["mimix", "fruzzy", "game-house"]
  .map((slug) => projects.find((project) => project.slug === slug))
  .filter(Boolean)
  .map(shotOf);

function Roll({ text, hover }) {
  return (
    <span className="post-roll">
      <span>{text}</span>
      <span aria-hidden="true">{hover}</span>
    </span>
  );
}

function PostButtons({ first }) {
  const navigate = useNavigate();
  const go = (e, to) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    navigate(to);
  };

  return (
    <div className="post-buttons">
      <Magnet>
        <a className="post-btn post-btn-home" href={first.to} onClick={(e) => go(e, first.to)}>
          <span className="post-fill" aria-hidden="true" />
          <svg className="post-plane" viewBox="0 0 32 32" aria-hidden="true">
            <path d="M3 15 L29 4 L21 28 L15 18 Z" />
            <path d="M15 18 L29 4" />
          </svg>
          <Roll text={first.text} hover={first.hover} />
        </a>
      </Magnet>
      <Magnet>
        <a className="post-btn post-btn-work" href="/projects" onClick={(e) => go(e, "/projects")}>
          <span className="post-fill" aria-hidden="true" />
          <Roll text="Explore my work" hover="Let's take a look" />
          <span className="post-arrow" aria-hidden="true">
            <span>
              <Arrow dir="right" />
            </span>
            <span>
              <Arrow dir="right" />
            </span>
          </span>
          <span className="post-peek" aria-hidden="true">
            {previews.map((shot, i) => (
              <img key={shot.src} src={shot.src} alt="" style={{ "--i": i }} loading="lazy" />
            ))}
          </span>
        </a>
      </Magnet>
    </div>
  );
}

export default PostButtons;
