import "./Shape.css";

const polygon = (count, outer, inner) => {
  const points = [];
  for (let i = 0; i < count * 2; i++) {
    const angle = (Math.PI * i) / count - Math.PI / 2;
    const radius = i % 2 ? inner : outer;
    points.push(
      `${(100 + Math.cos(angle) * radius).toFixed(1)} ${(100 + Math.sin(angle) * radius).toFixed(1)}`,
    );
  }
  return `M${points.join(" L")} Z`;
};

const scallop = (count, radius) => {
  const bump = (radius * Math.sin(Math.PI / count) * 1.15).toFixed(1);
  let path = `M${100 + radius} 100`;
  for (let i = 1; i <= count; i++) {
    const angle = (Math.PI * 2 * i) / count;
    const x = (100 + Math.cos(angle) * radius).toFixed(1);
    const y = (100 + Math.sin(angle) * radius).toFixed(1);
    path += ` A${bump} ${bump} 0 0 1 ${x} ${y}`;
  }
  return path + " Z";
};

const paths = {
  burst: polygon(20, 100, 86),
  star: polygon(5, 98, 56),
  soft: polygon(8, 96, 76),
  flower: scallop(9, 76),
  sparkle: "M100 0 C106 72 128 94 200 100 C128 106 106 128 100 200 C94 128 72 106 0 100 C72 94 94 72 100 0 Z",
  spark: "M100 0 C114 58 142 86 200 100 C142 114 114 142 100 200 C86 142 58 114 0 100 C58 86 86 58 100 0 Z",
};

const rounded = { star: 22, soft: 30, burst: 4 };

function Shape({ kind, color, stroke, outline, className = "", children }) {
  return (
    <div className={`shape ${className}`}>
      <svg viewBox="-16 -16 232 232" aria-hidden="true">
        {outline && (
          <path
            d={paths[kind]}
            fill={outline}
            stroke={outline}
            strokeWidth={(rounded[kind] || 0) + 12}
            strokeLinejoin="round"
          />
        )}
        <path
          d={paths[kind]}
          fill={color}
          stroke={stroke || color}
          strokeWidth={stroke ? 3 : rounded[kind] || 0}
          strokeLinejoin="round"
        />
      </svg>
      {children && <div className="shape-content">{children}</div>}
    </div>
  );
}

export default Shape;
