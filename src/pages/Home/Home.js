import Navbar from "../../components/Navbar/Navbar";
import About from "../../sections/About/About";
import Hero from "../../sections/Hero/Hero";
import Tools from "../../sections/Tools/Tools";
import "./Home.css";

function Home() {
  return (
    <main className="home" id="home">
      <Navbar delay={3.6} />
      <Hero />
      <About />
      <Tools />
    </main>
  );
}

export default Home;
