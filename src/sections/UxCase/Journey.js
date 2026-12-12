import { useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { flow, originals, personas } from "../../data/campus";
import useMedia from "../../hooks/useMedia";
import { Roll } from "./bits";
import "./Journey.css";

const wideBoard = {
  width: 1280,
  height: 680,
  road: "M240 96 H1040 A122 122 0 0 1 1040 340 H240 A122 122 0 0 0 240 584 H1040",
  shortcut: "M1133 138 Q1000 219 867 340",
  places: [
    [18.8, 14.1],
    [36.4, 14.1],
    [54.1, 14.1],
    [71.8, 14.1],
    [88.5, 20.3],
    [85.2, 48.4],
    [67.7, 50],
    [50, 50],
    [32.3, 50],
    [14.8, 51.6],
    [11.5, 79.7],
    [28.2, 85.9],
    [45.9, 85.9],
    [63.6, 85.9],
    [81.3, 85.9],
  ],
};

const phoneBoard = {
  width: 350,
  height: 874,
  road: "M130 62 H220 A75 75 0 0 1 220 212 H130 A75 75 0 0 0 130 362 H220 A75 75 0 0 1 220 512 H130 A75 75 0 0 0 130 662 H220 A75 75 0 0 1 220 812 H130",
  shortcut: "M67 246 Q141 291 215 362",
  places: [
    [37.1, 7.1],
    [71.9, 7.9],
    [81.6, 19.8],
    [50.7, 24.3],
    [19.1, 28.2],
    [26.8, 40.4],
    [61.5, 41.4],
    [84.3, 50],
    [61.5, 58.6],
    [26.8, 59.6],
    [19.1, 71.8],
    [50.7, 75.7],
    [81.6, 80.2],
    [71.9, 92.1],
    [37.1, 92.9],
  ],
};

const dots = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];

function Die({ number }) {
  return (
    <span className="ux-die">
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((dot) => (
        <i key={dot} className={dots[number].includes(dot) ? "is-dot" : ""} />
      ))}
    </span>
  );
}

function Journey({ onOpen }) {
  const ref = useRef(null);
  const road = useRef(null);
  const [route, setRoute] = useState(1);
  const [rolls, setRolls] = useState(0);
  const wide = useMedia("(min-width: 900px)");
  const board = wide ? wideBoard : phoneBoard;
  const { steps } = flow.branches[route];

  const tiles = [
    ...flow.start.map((text) => ({ text })),
    { text: flow.question, type: "is-big" },
    { text: flow.profile, type: "is-yes" },
    { text: flow.hub, type: "is-big" },
    ...steps.map((text) => ({ text, type: "is-route" })),
    ...flow.end.map((text) => ({ text, type: "is-end" })),
  ];

  const places = steps.length === 4 ? board.places : board.places.filter((place, i) => i !== 9);

  const last = places.length - 1;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: wide ? ["start start", "end end"] : ["start 0.5", "end 0.75"],
  });
  const walk = useTransform(scrollYProgress, wide ? [0.04, 0.94] : [0, 1], [0, last]);
  const step = useSpring(useTransform(walk, Math.round), { stiffness: 90, damping: 17 });

  const pointAt = (value) => {
    if (!road.current) return { x: 0, y: 0 };
    return road.current.getPointAtLength((value / last) * road.current.getTotalLength());
  };
  const x = useTransform(step, (value) => `${(pointAt(value).x / board.width) * 100}%`);
  const y = useTransform(step, (value) => `${(pointAt(value).y / board.height) * 100}%`);
  const hop = useTransform(step, (value) => `${Math.abs(Math.sin(value * Math.PI)) * -90}%`);

  const roll = () => {
    setRolls(rolls + 1);
    setRoute(Math.floor(Math.random() * 6));
  };

  return (
    <section className="ux-journey" id="journey" ref={ref}>
      <div className="ux-journey-stage">
        <div className="ux-journey-side">
          <h2>Maya’s way through the app</h2>
          <p>After the home dashboard there are six ways to go. Roll the die or pick one.</p>
          <div className="ux-routes">
            <button
              type="button"
              className="ux-roll-die"
              onClick={roll}
              aria-label="Roll the die"
              style={{ transform: `rotate(${rolls * 360}deg)` }}
            >
              <Die number={route} />
            </button>
            <ul>
              {flow.branches.map((branch, i) => (
                <li key={branch.name}>
                  <button type="button" aria-pressed={route === i} onClick={() => setRoute(i)}>
                    <Die number={i} />
                    {branch.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            className="ux-link"
            onClick={() => onOpen({ src: originals.userFlow, name: "Original user flow" })}
          >
            <Roll>See the original diagram</Roll>
          </button>
        </div>

        <div className="ux-game">
          <svg viewBox={`0 0 ${board.width} ${board.height}`} aria-hidden="true">
            <path ref={road} className="ux-road" d={board.road} />
            <path className="ux-road-dots" d={board.road} />
            <path className="ux-shortcut" d={board.shortcut} />
          </svg>
          <span className="ux-no">No</span>
          <ol>
            {tiles.map(({ text, type = "" }, i) => (
              <li
                key={i}
                className={`ux-tile ${type}`}
                style={{ left: `${places[i][0]}%`, top: `${places[i][1]}%` }}
              >
                <span key={text}>{text}</span>
              </li>
            ))}
          </ol>
          <motion.div className="ux-pawn" style={{ x, y }}>
            <motion.img src={personas[0].photo} alt="" style={{ y: hop }} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default Journey;
