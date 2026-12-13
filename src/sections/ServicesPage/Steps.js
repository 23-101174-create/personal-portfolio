import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { stages } from "../../data/services";
import useMedia from "../../hooks/useMedia";
import Line from "./Words";
import "./Steps.css";

const wideLine =
  "M10 190 C60 60 150 50 140 140 C130 210 50 200 70 130 C90 60 210 70 200 150 C190 220 130 215 150 160 C175 95 270 100 320 160 C390 230 420 300 490 250 C560 200 510 120 450 150 C380 185 420 330 540 330 H660 V130 H860 V330 H700 C700 420 820 440 930 400 C1000 372 1040 350 1070 300 C1078 250 1102 226 1152 218 C1102 210 1078 186 1070 136 C1062 186 1038 210 988 218 C1038 226 1062 250 1070 300";
const phoneLine =
  "M60 -20 C20 60 100 70 90 110 C80 150 20 130 35 90 C50 50 110 80 95 150 C80 220 20 260 40 330 C60 400 120 370 95 320 C70 280 20 330 30 420 V520 H100 V620 H30 V700 C30 760 62 770 64 820 C67 846 76 855 102 858 C76 861 67 870 64 896 C61 870 52 861 26 858 C52 855 61 846 64 820";

function Steps() {
  const ref = useRef(null);
  const wide = useMedia("(min-width: 900px)");
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.75", "end 0.85"] });
  const pathLength = useTransform(scrollYProgress, [0, 1], [0.02, 1]);

  return (
    <section className="sv-steps">
      <h2 aria-label="From the first idea to the final detail.">
        <Line>From the first idea</Line>
        <Line delay={0.1}>to the final detail.</Line>
      </h2>
      <div className="sv-path" ref={ref}>
        <svg viewBox={wide ? "0 0 1240 460" : "0 0 130 920"} aria-hidden="true">
          <motion.path key={wide ? "wide" : "phone"} d={wide ? wideLine : phoneLine} style={{ pathLength }} />
        </svg>
        <ol>
          {stages.map(([name, text]) => (
            <li key={name}>
              <h3>
                <Line>{name}</Line>
              </h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default Steps;
