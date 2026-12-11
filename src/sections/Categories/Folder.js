import { useRef, useState } from "react";
import { linkOf } from "../../data/categories";

const back =
  "M0 58 Q0 40 18 40 L22 40 C38 40 40 6 58 6 L118 6 C136 6 138 40 154 40 L282 40 Q300 40 300 58 L300 332 Q300 350 282 350 L18 350 Q0 350 0 332 Z";

const two = (n) => String(n).padStart(2, "0");

function Folder({ category, index, forced, onEnter }) {
  const node = useRef(null);
  const touch = useRef(false);
  const [open, setOpen] = useState(false);
  const { name, about, tone, count, previews } = category;
  const shown = open || forced;

  const click = (e) => {
    if (touch.current && !shown) {
      e.preventDefault();
      setOpen(true);
      return;
    }
    onEnter(e, node.current);
  };

  return (
    <a
      ref={node}
      href={linkOf(name)}
      className={shown ? "folder folder-open" : "folder"}
      style={{ "--front": tone.front, "--back": tone.back, "--ink": tone.ink }}
      aria-label={`${name}, ${count} projects. ${about}`}
      onPointerDown={(e) => (touch.current = e.pointerType !== "mouse")}
      onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onClick={click}
    >
      <span className="folder-lid" aria-hidden="true">
        <svg className="folder-back" viewBox="0 0 300 350" preserveAspectRatio="none">
          <path d={back} />
        </svg>
        <span className="folder-index">{two(index + 1)}</span>
      </span>
      <span className="folder-sheet" aria-hidden="true" />
      <span className="folder-papers" aria-hidden="true">
        {previews.map((shot, i) => (
          <span
            key={shot.title}
            className="folder-paper"
            style={{
              "--x": `${(i - (previews.length - 1) / 2) * 44}%`,
              "--y": i === 1 ? "-70%" : "-52%",
              "--turn": `${(i - (previews.length - 1) / 2) * 12}deg`,
              "--i": i,
              zIndex: i === 1 ? 3 : 2 - i,
            }}
          >
            <img
              src={shot.src}
              width={shot.width}
              height={shot.height}
              alt=""
              loading="lazy"
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
          </span>
        ))}
      </span>
      <span className="folder-front" aria-hidden="true">
        <span className="folder-row">
          <span className="folder-kind">Folder</span>
          <span className="folder-count">
            <b>{two(count)}</b> projects
          </span>
        </span>
        <span className="folder-name">{name}</span>
        <span className="folder-about">{about}</span>
        <span className="folder-go">
          <span className="folder-roll">
            <span>Open folder</span>
            <span>Open folder</span>
          </span>
          <svg viewBox="0 0 24 24">
            <path d="M5 12h13M13 6l6 6-6 6" />
          </svg>
        </span>
      </span>
    </a>
  );
}

export default Folder;
