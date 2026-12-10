import { useState } from "react";
import "./Loupe.css";

const zoom = 2.5;
const size = 180;

function Loupe({ image, alt }) {
  const [lens, setLens] = useState(null);

  const move = (e) => {
    if (e.pointerType !== "mouse") return;
    const box = e.currentTarget.getBoundingClientRect();
    setLens({ x: e.clientX - box.left, y: e.clientY - box.top, w: box.width, h: box.height });
  };

  return (
    <span className="loupe" onPointerMove={move} onPointerLeave={() => setLens(null)}>
      <img src={image.src} alt={alt} width={image.width} height={image.height} loading="lazy" />
      {lens && (
        <span
          className="loupe-lens"
          aria-hidden="true"
          style={{
            left: lens.x,
            top: lens.y,
            backgroundImage: `url(${image.src})`,
            backgroundSize: `${lens.w * zoom}px ${lens.h * zoom}px`,
            backgroundPosition: `${size / 2 - lens.x * zoom}px ${size / 2 - lens.y * zoom}px`,
          }}
        />
      )}
    </span>
  );
}

export default Loupe;
