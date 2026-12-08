import { useEffect, useLayoutEffect, useRef } from "react";
import Lenis from "lenis";
import Navbar from "../../components/Navbar/Navbar";
import About from "../../sections/About/About";
import Archive from "../../sections/Archive/Archive";
import Contact from "../../sections/Contact/Contact";
import Footer from "../../sections/Footer/Footer";
import Hero from "../../sections/Hero/Hero";
import Services from "../../sections/Services/Services";
import Toolkit from "../../sections/Toolkit/Toolkit";
import Work from "../../sections/Work/Work";
import "./Home.css";

function Home() {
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

  return (
    <main className="home">
      <Navbar lenis={lenis} />
      <Hero />
      <About />
      <Toolkit />
      <Work />
      <Services />
      <Archive />
      <Contact />
      <Footer />
    </main>
  );
}

export default Home;
