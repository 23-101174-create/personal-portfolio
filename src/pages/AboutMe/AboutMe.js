import Curtain from "../../components/Curtain/Curtain";
import Navbar from "../../components/Navbar/Navbar";
import useSmoothScroll from "../../hooks/useSmoothScroll";
import Footer from "../../sections/Footer/Footer";
import Hello from "../../sections/AboutMe/Hello";
import Story from "../../sections/AboutMe/Story";
import Interests from "../../sections/AboutMe/Interests";
import Skills from "../../sections/AboutMe/Skills";
import Journey from "../../sections/AboutMe/Journey";
import Goals from "../../sections/AboutMe/Goals";
import Outro from "../../sections/AboutMe/Outro";
import "./AboutMe.css";

function AboutMe() {
  const lenis = useSmoothScroll();

  return (
    <main className="about-me">
      <Curtain />
      <Navbar lenis={lenis} />
      <Hello />
      <Story />
      <Interests />
      <Skills />
      <Journey />
      <Goals />
      <Outro />
      <Footer />
    </main>
  );
}

export default AboutMe;
