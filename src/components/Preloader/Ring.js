import { motion } from "framer-motion";

const ellipse = "M 30 300 A 470 190 0 1 1 970 300 A 470 190 0 1 1 30 300";

function Ring({ front }) {
  return (
    <svg
      className={front ? "ring ring-front" : "ring"}
      viewBox="0 0 1000 600"
      preserveAspectRatio="none"
    >
      {front && (
        <defs>
          <clipPath id="ring-front-half">
            <rect x="0" y="300" width="1000" height="300" />
          </clipPath>
        </defs>
      )}
      <g
        transform="rotate(-16 500 300)"
        clipPath={front ? "url(#ring-front-half)" : undefined}
      >
        <motion.path
          d={ellipse}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, delay: 1.3, ease: "easeInOut" }}
        />
      </g>
    </svg>
  );
}

export default Ring;
