import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { scenes } from "../../data/services";
import useSize from "../../hooks/useSize";
import Face from "./Face";

const safari = window.CSS?.supports("font", "-apple-system-body");

function Form({ number, room }) {
  const { w } = useSize();
  const ref = useRef(null);
  const margin = number === 0 ? "0px" : "0px 0px -15% 0px";
  const seen = useInView(ref, { once: true, amount: 0.3, margin });
  const scene = scenes[number];
  const [x, y, width, height] = scene.view;
  const u = Math.min((w * room) / width, (w * (scene.tall || 1.05)) / height);
  const end = scene.phone || scene.to || scene.from;
  const shown = scene.small || [0, 1, 2, 3, 4, 5];
  const flat = scene.to ? null : { rotateX: -90, opacity: 0 };

  const pose = ([px, py, z, rotateX, rotateY, rotate]) => ({
    x: (px - x) * u,
    y: (py - y) * u,
    z: z * u,
    rotateX,
    rotateY,
    rotate,
    opacity: 1,
  });

  return (
    <div className="sv-form" ref={ref} style={{ "--u": `${u}px`, width: width * u, height: height * u }}>
      <div className="sv-centre">
        {shown.map((i) => {
          const last = pose(end[i]);
          return (
            <motion.div
              key={i}
              className="sv-piece"
              initial={{ ...pose(scene.from[i]), ...flat }}
              animate={safari && seen ? last : undefined}
              whileInView={safari ? undefined : last}
              viewport={{ once: true, margin }}
              transition={{ duration: 1.1, delay: i * 0.08, ease: [0.6, 0, 0.2, 1] }}
            >
              <Face face={scene.faces[i]} />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

export default Form;
