import { useReducedMotion } from "framer-motion";
import Curtain from "../../components/Curtain/Curtain";
import Navbar from "../../components/Navbar/Navbar";
import useMedia from "../../hooks/useMedia";
import useSmoothScroll from "../../hooks/useSmoothScroll";
import Closing from "../../sections/Resume/Closing";
import Intro from "../../sections/Resume/Intro";
import Sheet from "../../sections/Resume/Sheet";
import Footer from "../../sections/Footer/Footer";

function Resume() {
  const lenis = useSmoothScroll();
  const wide = useMedia("(min-width: 900px)");
  const still = useReducedMotion();

  return (
    <main id="resume-page">
      <Curtain />
      <Navbar lenis={lenis} />
      <Intro />
      <Sheet fold={wide && !still} />
      <Closing />
      <Footer />
    </main>
  );
}

export default Resume;
