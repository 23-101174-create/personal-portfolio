import { useId, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import "./TextLoop.css";

const width = 1200;
const height = 520;
const middle = height / 2;
const mint = "#7ee8c4";
const darkMint = "#5fc9a6";

const wrap = (value, length) => ((value % length) + length) % length;

const makeWave = (curve) =>
  `M -320 ${middle} Q -160 ${middle - curve} 0 ${middle} T 320 ${middle} T 640 ${middle} T 960 ${middle} T 1280 ${middle} T 1520 ${middle}`;

function TextLoop({
  text,
  speed = 70,
  curviness = 14,
  angle = 10,
  fontSize = 40,
  ribbonWidth = 74,
  className = "",
}) {
  const pathRef = useRef(null);
  const crossPathRef = useRef(null);
  const measureRef = useRef(null);
  const textRefs = useRef([]);
  const crossTextRefs = useRef([]);
  const [size, setSize] = useState({ length: 0, crossLength: 0, repeat: 1 });

  const id = useId().replace(/:/g, "");
  const wave = makeWave(curviness * 2.2);
  const crossWave = makeWave(-curviness * 2.2);
  const turn = `rotate(${angle / 2} ${width / 2} ${middle})`;
  const crossTurn = `rotate(${-angle / 2} ${width / 2} ${middle})`;
  const line = `${text.toUpperCase()} ✦ `;
  const textStyle = { fontSize, fontWeight: 900, letterSpacing: 2 };

  useLayoutEffect(() => {
    const measure = () => {
      const length = pathRef.current.getTotalLength();
      const crossLength = crossPathRef.current.getTotalLength();
      const lineWidth = measureRef.current.getComputedTextLength();
      setSize({ length, crossLength, repeat: Math.max(1, Math.round(length / lineWidth)) });
    };

    measure();
    document.fonts.ready.then(measure);
  }, [wave, line, fontSize]);

  useLayoutEffect(() => {
    const { length, crossLength } = size;
    if (!length) return;

    let travel = 0;
    let boost = 0;
    let lastScroll = window.scrollY;

    const move = (time, delta) => {
      boost *= 0.94;
      travel += ((speed + boost) * delta) / 1000;

      const offset = wrap(travel, length);
      const crossOffset = wrap(-travel, crossLength);
      textRefs.current[0].setAttribute("startOffset", offset);
      textRefs.current[1].setAttribute("startOffset", offset - length);
      crossTextRefs.current[0].setAttribute("startOffset", crossOffset);
      crossTextRefs.current[1].setAttribute("startOffset", crossOffset - crossLength);
    };

    const onScroll = () => {
      boost = Math.max(-600, Math.min(600, boost + (window.scrollY - lastScroll) * 3));
      lastScroll = window.scrollY;
    };

    gsap.ticker.add(move);
    window.addEventListener("scroll", onScroll);

    return () => {
      gsap.ticker.remove(move);
      window.removeEventListener("scroll", onScroll);
    };
  }, [size, speed]);

  const renderText = (refs, pathId, length) =>
    [0, 1].map((i) => (
      <text
        key={i}
        className="text-loop-text"
        style={textStyle}
        dominantBaseline="central"
        textLength={length || undefined}
        lengthAdjust="spacing"
      >
        <textPath ref={(el) => (refs.current[i] = el)} href={`#${pathId}`}>
          {line.repeat(size.repeat)}
        </textPath>
      </text>
    ));

  return (
    <div className={`text-loop ${className}`}>
      <svg className="text-loop-svg" viewBox={`0 0 ${width} ${height}`} aria-label={text}>
        <defs>
          <filter
            id={`shadow-${id}`}
            filterUnits="userSpaceOnUse"
            x={-width}
            y={-height}
            width={width * 3}
            height={height * 3}
          >
            <feGaussianBlur stdDeviation={ribbonWidth * 0.11} />
          </filter>
          <mask
            id={`under-${id}`}
            maskUnits="userSpaceOnUse"
            x={-width}
            y={-height}
            width={width * 3}
            height={height * 3}
          >
            <path d={crossWave} transform={crossTurn} fill="none" stroke="#fff" strokeWidth={ribbonWidth} />
          </mask>
        </defs>

        <text ref={measureRef} className="text-loop-measure" style={textStyle}>
          {line}
        </text>

        <g transform={crossTurn}>
          <path
            ref={crossPathRef}
            id={`cross-${id}`}
            d={crossWave}
            fill="none"
            stroke={darkMint}
            strokeWidth={ribbonWidth}
          />
          {renderText(crossTextRefs, `cross-${id}`, size.crossLength)}
        </g>

        <g mask={`url(#under-${id})`}>
          <path
            d={wave}
            transform={`translate(0 ${ribbonWidth * 0.08}) ${turn}`}
            filter={`url(#shadow-${id})`}
            fill="none"
            stroke="#000"
            strokeOpacity={0.42}
            strokeWidth={ribbonWidth}
          />
        </g>

        <g transform={turn}>
          <path
            ref={pathRef}
            id={`main-${id}`}
            d={wave}
            fill="none"
            stroke={mint}
            strokeWidth={ribbonWidth}
          />
          {renderText(textRefs, `main-${id}`, size.length)}
        </g>
      </svg>
    </div>
  );
}

export default TextLoop;
