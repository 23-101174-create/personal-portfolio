import { useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";

function useStep(count) {
  const ref = useRef(null);
  const [step, setStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    setStep(Math.min(count - 1, Math.floor(value * count)));
  });

  return [ref, step];
}

export default useStep;
