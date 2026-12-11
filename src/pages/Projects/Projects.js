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
