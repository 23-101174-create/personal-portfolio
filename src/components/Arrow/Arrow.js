import "./Arrow.css";

const turns = { right: 0, "up-right": -45, up: -90, left: 180, down: 90 };

function Arrow({ dir = "right", className = "" }) {
  return (
    <svg
      className={`arrow ${className}`}
      viewBox="0 0 24 24"
      style={{ rotate: `${turns[dir]}deg` }}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3 12.6c4.2-.9 9.6-1.1 16.4-.5" />
      <path d="M14.2 6.4c1.6 2.3 3.4 4 6.1 5.6-2.8 1.3-4.6 3-6 5.6" />
    </svg>
  );
}

export default Arrow;
