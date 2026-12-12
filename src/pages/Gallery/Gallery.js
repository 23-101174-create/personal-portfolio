import { useMemo } from "react";
import Curtain from "../../components/Curtain/Curtain";
import Navbar from "../../components/Navbar/Navbar";
import useSmoothScroll from "../../hooks/useSmoothScroll";
import Exhibition from "../../sections/Gallery/Exhibition";
import Fallback from "../../sections/Gallery/Fallback";
import Footer from "../../sections/Footer/Footer";
import "./Gallery.css";

const canRender = () => {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
};

function Gallery() {
  const lenis = useSmoothScroll();
  const full = useMemo(
    () => canRender() && !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  return (
    <main className="gallery-page">
      <Curtain />
      <Navbar lenis={lenis} />
      {full ? <Exhibition lenis={lenis} /> : <Fallback />}
      <Footer />
    </main>
  );
}

export default Gallery;
