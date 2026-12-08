import { useEffect, useRef } from "react";
import Logo from "../Logo/Logo";
import "./Space.css";

const gap = 320;
const tiles = ["UI/UX", "Brand", "3D", "Apps", "Web", "✦"];

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

function buildItems(projects) {
  const items = [];
  let tile = 0;
  projects.forEach((project, i) => {
    items.push({ image: project.src });
    if (i % 3 === 2 && tile < tiles.length) items.push({ text: tiles[tile++] });
  });
  return items.map((item, i) => {
    let x = Math.sin(i * 2.4) * 34;
    const y = Math.cos(i * 1.7) * 26;
    if (Math.abs(x) < 12) x = x < 0 ? -16 : 16;
    return { ...item, x, y, z: -(i + 1) * gap };
  });
}

function Space({ projects, onEnd }) {
  const boxRef = useRef(null);
  const worldRef = useRef(null);
  const titleRef = useRef(null);
  const barRef = useRef(null);
  const itemRefs = useRef([]);
  const endRef = useRef(onEnd);
  endRef.current = onEnd;
  const items = useRef(buildItems(projects)).current;

  useEffect(() => {
    const box = boxRef.current;
    const travel = (items.length + 2) * gap;
    let progress = -0.15;
    let target = 0;
    let mouseX = 0;
    let mouseY = 0;
    let tiltX = 0;
    let tiltY = 0;
    let touchY = null;
    let ended = false;
    let raf = 0;

    const push = (amount) => {
      target = clamp(target + amount, 0, 1);
    };

    const onWheel = (e) => {
      e.preventDefault();
      push((Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * 0.00022);
    };

    const onTouchStart = (e) => {
      touchY = e.touches[0].clientY;
    };

    const onTouchMove = (e) => {
      if (touchY === null) return;
      e.preventDefault();
      const y = e.touches[0].clientY;
      push((touchY - y) * 0.0009);
      touchY = y;
    };

    const onKey = (e) => {
      if (e.key === "ArrowDown" || e.key === " ") push(0.05);
      if (e.key === "ArrowUp") push(-0.05);
    };

    const onMove = (e) => {
      mouseX = e.clientX / window.innerWidth - 0.5;
      mouseY = e.clientY / window.innerHeight - 0.5;
    };

    const frame = () => {
      if (!worldRef.current) return;
      progress += (target - progress) * 0.07;
      tiltX += (mouseX - tiltX) * 0.05;
      tiltY += (mouseY - tiltY) * 0.05;

      worldRef.current.style.transform = `rotateY(${tiltX * 8}deg) rotateX(${-tiltY * 8}deg)`;

      items.forEach((item, i) => {
        const el = itemRefs.current[i];
        if (!el) return;
        const z = item.z + progress * travel;
        const fadeIn = clamp((z + 4200) / 1600, 0, 1);
        const fadeOut = clamp((700 - z) / 300, 0, 1);
        el.style.transform = `translate(-50%, -50%) translate3d(${item.x}vw, ${item.y}vh, ${z}px)`;
        el.style.opacity = fadeIn * fadeOut;
        el.style.visibility = fadeIn * fadeOut > 0.01 ? "visible" : "hidden";
      });

      titleRef.current.style.opacity = clamp(1 - progress * 14, 0, 1);
      titleRef.current.style.transform = `translate(-50%, -50%) scale(${1 + Math.max(progress, 0) * 4})`;
      barRef.current.style.width = `${clamp(progress, 0, 1) * 100}%`;

      if (!ended && target >= 1 && progress > 0.985) {
        ended = true;
        endRef.current();
      }
      raf = requestAnimationFrame(frame);
    };

    box.addEventListener("wheel", onWheel, { passive: false });
    box.addEventListener("touchstart", onTouchStart, { passive: true });
    box.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointermove", onMove);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      box.removeEventListener("wheel", onWheel);
      box.removeEventListener("touchstart", onTouchStart);
      box.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointermove", onMove);
    };
  }, [items]);

  return (
    <div className="space" ref={boxRef}>
      <div className="space-world" ref={worldRef}>
        {items.map((item, i) => (
          <div key={i} className="space-item" ref={(el) => (itemRefs.current[i] = el)}>
            {item.image ? (
              <img src={item.image} alt="" draggable="false" />
            ) : (
              <div className="space-tile">
                <span>{item.text}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="space-title" ref={titleRef}>
        <h1>
          <Logo />
        </h1>
        <p>UI/UX & visual designer</p>
      </div>

      <div className="space-bottom">
        <span>scroll to fly through my work</span>
        <div className="space-bar">
          <span ref={barRef} />
        </div>
      </div>
    </div>
  );
}

export default Space;
