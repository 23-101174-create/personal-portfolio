import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import Curtain from "../../components/Curtain/Curtain";
import Navbar from "../../components/Navbar/Navbar";
import useSmoothScroll from "../../hooks/useSmoothScroll";
import Footer from "../../sections/Footer/Footer";
import Opening from "../../sections/Projects/Opening";
import Gallery from "../../sections/Projects/Gallery";
import Closing from "../../sections/Projects/Closing";
import "./Projects.css";

function Projects() {
  const lenis = useSmoothScroll();
  const [params] = useSearchParams();
  const asked = useRef(!!params.get("category"));

  useEffect(() => {
    if (!asked.current) return;
    const frame = requestAnimationFrame(() => {
      const gallery = document.getElementById("gallery");
      if (lenis.current) lenis.current.scrollTo(gallery, { immediate: true, force: true });
      else window.scrollTo(0, gallery.offsetTop);
    });
    return () => cancelAnimationFrame(frame);
  }, [lenis]);

  return (
    <main className="projects-page">
      <Curtain />
      <Navbar lenis={lenis} />
      <Opening lenis={lenis} />
      <Gallery />
      <Closing />
      <Footer />
    </main>
  );
}

export default Projects;
