import { useReducedMotion } from "framer-motion";
import Curtain from "../../components/Curtain/Curtain";
import Navbar from "../../components/Navbar/Navbar";
import useMedia from "../../hooks/useMedia";
import useSmoothScroll from "../../hooks/useSmoothScroll";
import Closing from "../../sections/ServicesPage/Closing";
import Show from "../../sections/ServicesPage/Show";
import Stack from "../../sections/ServicesPage/Stack";
import Steps from "../../sections/ServicesPage/Steps";
import Footer from "../../sections/Footer/Footer";
import "./Services.css";

function Services() {
  const lenis = useSmoothScroll();
  const wide = useMedia("(min-width: 900px)");
  const still = useReducedMotion();

  return (
    <main id="services-page" className="sv-page">
      <Curtain />
      <Navbar lenis={lenis} />
      {wide && !still ? <Show lenis={lenis} /> : <Stack />}
      <Steps />
      <Closing />
      <Footer />
    </main>
  );
}

export default Services;
