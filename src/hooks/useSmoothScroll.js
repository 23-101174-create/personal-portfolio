import { useEffect, useLayoutEffect, useRef } from "react";
import Lenis from "lenis";

function useSmoothScroll() {
  const lenis = useRef(null);

  useLayoutEffect(() => {
    window.history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const instance = new Lenis({ lerp: 0.09, anchors: true });
    lenis.current = instance;
    let raf = 0;
    const loop = (time) => {
      instance.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      instance.destroy();
      lenis.current = null;
    };
  }, []);

  return lenis;
}

export default useSmoothScroll;
