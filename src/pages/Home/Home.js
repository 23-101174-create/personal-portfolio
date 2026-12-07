import Button from "../../components/Button/Button";
import Navbar from "../../components/Navbar/Navbar";
import Orbit from "../../components/Orbit/Orbit";
import SplitText from "../../components/SplitText/SplitText";
import Typewriter from "../../components/Typewriter/Typewriter";
import projects from "../../data/projects";
import "./Home.css";

const heroImages = projects.filter((project) => project.hero);

function Home() {
  return (
    <main className="home" id="home">
      <Navbar delay={3.6} />

      <section className="hero">
        <Orbit images={heroImages} />

        <div className="hero-content">
          <Typewriter
            className="hero-label"
            text="UI/UX & Visual Designer — Cairo, Egypt"
            delay={3.4}
          />

          <h1 className="hero-title">
            <SplitText text="Rawda" className="hero-rawda" delay={2.7} />
            <SplitText text="Ehab" className="hero-ehab" delay={3} stagger={0.08} />
          </h1>
        </div>

        <Button
          className="hero-button"
          text="See selected work ↓"
          href="#work"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 3.8 }}
        />
      </section>
    </main>
  );
}

export default Home;
