import { useState } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { Link } from "react-router-dom";
import Magnet from "../../components/Magnet/Magnet";
import Pill from "../../components/Pill/Pill";
import { turns } from "../../data/services";

function Walk() {
  const [angle, setAngle] = useState(3);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (value) => {
    setAngle(Math.abs((Math.floor(value / 80) % 12) - 6));
  });

  const move = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const place = (e.clientX - box.left) / box.width;
    setAngle(Math.max(0, Math.min(turns.length - 1, Math.floor(place * turns.length))));
  };

  return (
    <span className="sv-walk" onPointerMove={move}>
      {turns.map((src, i) => (
        <img
          key={src}
          src={src}
          alt={i === 0 ? "Low-poly house" : ""}
          className={i === angle ? "is-on" : ""}
        />
      ))}
    </span>
  );
}

function Inside({ face }) {
  if (face.type === "turn") return <Walk />;
  if (face.type === "button") {
    return (
      <Magnet strength={0.15}>
        <Pill text="It works, press it" to="/contact" arrow="right" />
      </Magnet>
    );
  }
  if (face.type === "code") {
    return (
      <>
        <b>{face.name}</b>
        <pre>{face.text}</pre>
      </>
    );
  }
  if (face.type === "strip") {
    return (
      <img
        src={face.src}
        alt=""
        style={{
          height: `calc(var(--u) * ${face.full})`,
          marginTop: `calc(var(--u) * ${-face.top})`,
        }}
      />
    );
  }
  if (face.src) return <img src={face.src} alt={face.title || ""} />;
  return null;
}

function Face({ face }) {
  const className = `sv-face is-${face.type} ${face.edge ? `is-${face.edge}` : ""}`;
  const style = {
    width: `calc(var(--u) * ${face.w})`,
    height: `calc(var(--u) * ${face.h})`,
    left: `calc(var(--u) * ${-face.w / 2})`,
    top: `calc(var(--u) * ${-face.h / 2})`,
  };

  if (!face.to) {
    return (
      <div className={className} style={style}>
        <Inside face={face} />
      </div>
    );
  }
  return (
    <Link to={face.to} className={className} style={style} aria-label={`Open ${face.title}`}>
      <Inside face={face} />
      <span className="sv-face-name" aria-hidden="true">
        <span>{face.title}</span>
      </span>
    </Link>
  );
}

export default Face;
