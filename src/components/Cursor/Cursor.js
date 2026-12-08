import { useEffect, useRef } from "react";
import "./Cursor.css";

const count = 9;

function Cursor() {
  const starRef = useRef(null);
  const dots = useRef([]);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const mouse = { x: -100, y: -100 };
    const star = { x: -100, y: -100, spin: 0 };
    const trail = Array.from({ length: count }, () => ({ x: -100, y: -100 }));
    let frame = 0;

    const move = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const tick = () => {
      const dx = mouse.x + 18 - star.x;
      const dy = mouse.y + 18 - star.y;
      star.x += dx * 0.16;
      star.y += dy * 0.16;
      star.spin += Math.hypot(dx, dy) * 0.08;
      if (starRef.current) {
        starRef.current.style.transform = `translate(${star.x}px, ${star.y}px) rotate(${star.spin}deg)`;
      }
      trail.unshift({ x: star.x, y: star.y });
      trail.length = count * 3;
      dots.current.forEach((dot, i) => {
        const point = trail[(i + 1) * 3] || trail[trail.length - 1];
        if (dot && point)
          dot.style.transform = `translate(${point.x}px, ${point.y}px) scale(${1 - i / count})`;
      });
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", move);
    frame = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="cursor" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="cursor-dot" ref={(node) => (dots.current[i] = node)} />
      ))}
      <svg className="cursor-star" ref={starRef} viewBox="0 0 24 24">
        <path d="M12 0 C12.7 8.6 15.4 11.3 24 12 C15.4 12.7 12.7 15.4 12 24 C11.3 15.4 8.6 12.7 0 12 C8.6 11.3 11.3 8.6 12 0 Z" />
      </svg>
    </div>
  );
}

export default Cursor;
