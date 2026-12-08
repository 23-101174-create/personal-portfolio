import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Curtain from "../../components/Curtain/Curtain";
import Navbar from "../../components/Navbar/Navbar";
import useSmoothScroll from "../../hooks/useSmoothScroll";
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
  const lenis = useSmoothScroll();
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const timer = setTimeout(() => {
      const target = document.getElementById(hash.slice(1));
      if (!target) return;
      if (lenis.current) lenis.current.scrollTo(target, { immediate: true });
      else target.scrollIntoView();
    }, 200);
    return () => clearTimeout(timer);
  }, [hash, lenis]);

  return (
    <main className="home">
      <Curtain />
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
