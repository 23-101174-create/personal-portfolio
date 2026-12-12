import { useCallback, useState } from "react";
import Curtain from "../../components/Curtain/Curtain";
import Navbar from "../../components/Navbar/Navbar";
import useSmoothScroll from "../../hooks/useSmoothScroll";
import Footer from "../../sections/Footer/Footer";
import Cover from "../../sections/UxCase/Cover";
import Problem from "../../sections/UxCase/Problem";
import Personas from "../../sections/UxCase/Personas";
import Empathy from "../../sections/UxCase/Empathy";
import Journey from "../../sections/UxCase/Journey";
import Process from "../../sections/UxCase/Process";
import Final from "../../sections/UxCase/Final";
import Ending from "../../sections/UxCase/Ending";
import Chapters from "../../sections/UxCase/Chapters";
import { Lightbox } from "../../sections/UxCase/bits";
import "./UxCase.css";

function UxCase() {
  const lenis = useSmoothScroll();
  const [image, setImage] = useState(null);
  const close = useCallback(() => setImage(null), []);

  return (
    <main className="ux-page" id="ux-case-study">
      <Curtain />
      <Navbar lenis={lenis} />
      <Cover />
      <Problem />
      <Personas />
      <Empathy />
      <Journey onOpen={setImage} />
      <Process onOpen={setImage} />
      <Final onOpen={setImage} />
      <Ending />
      <Footer />
      <Chapters lenis={lenis} />
      <Lightbox image={image} onClose={close} />
    </main>
  );
}

export default UxCase;
