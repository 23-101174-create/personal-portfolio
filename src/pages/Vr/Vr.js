import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Curtain from "../../components/Curtain/Curtain";
import Navbar from "../../components/Navbar/Navbar";
import Pill from "../../components/Pill/Pill";
import Logo from "../../components/Logo/Logo";
import useHeadset from "../../hooks/useHeadset";
import useSmoothScroll from "../../hooks/useSmoothScroll";
import Footer from "../../sections/Footer/Footer";
import { enterVr, exploreOnScreen } from "../../data/exhibition";
import hall from "../../assets/vr/entry-hall.webp";
import branding from "../../assets/vr/entry-room-1.webp";
import screens from "../../assets/vr/entry-room-2.webp";
import websites from "../../assets/vr/entry-room-3.webp";
import models from "../../assets/vr/entry-room-4.webp";
import "./Vr.css";

const rooms = [
  { name: "Branding", image: branding, text: "Packaging, posters, cards and a cap you can walk around." },
  { name: "UI/UX Design", image: screens, text: "Apps on phones, screens on TVs, a watch, a car and a cash machine." },
  { name: "Web Design", image: websites, text: "Every website open on its own laptop or desktop." },
  { name: "3D Modeling & Art", image: models, text: "The real 3D models, turning under their own light." },
];

const ease = [0.22, 1, 0.36, 1];

function Entrance({ headset }) {
  const [asked, setAsked] = useState(false);
  const none = headset === "no";

  return (
    <div className="vr-entrance">
      <div className="vr-buttons">
        <Pill
          text="Enter VR Experience"
          href={none ? undefined : enterVr}
          onClick={none ? () => setAsked(true) : undefined}
          arrow="right"
          className="vr-enter"
        />
        <Pill text="Explore on Screen" href={exploreOnScreen} color="cream" className="vr-screen" />
      </div>
      <p className="vr-note" aria-live="polite">
        {headset === "yes" && "Your headset is ready."}
        {none && !asked && "No VR headset found in this browser, but you can still explore on your screen."}
        {none && asked && "This browser can't open VR. Open portfolio.rawdaehab.com in the Meta Quest Browser and press this button there."}
      </p>
    </div>
  );
}

function Vr() {
  const lenis = useSmoothScroll();
  const still = useReducedMotion();
  const headset = useHeadset();

  return (
    <main className="vr" id="vr-museum">
      <Curtain />
      <Navbar lenis={lenis} />

      <section className="vr-hero">
        <motion.img
          src={hall}
          alt="The welcome hall of the exhibition, with my logo on a burgundy wall and two open doors"
          className="vr-hall"
          initial={{ scale: still ? 1 : 1.18 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.4, delay: 0.7, ease }}
        />
        {!still &&
          ["left", "right"].map((side) => (
            <motion.span
              key={side}
              className={`vr-door vr-door-${side}`}
              aria-hidden="true"
              initial={{ rotateY: 0 }}
              animate={{ rotateY: side === "left" ? -104 : 104 }}
              transition={{ duration: 1.9, delay: 0.8, ease: [0.65, 0, 0.2, 1] }}
            >
              <span className="vr-door-logo">
                <Logo />
              </span>
            </motion.span>
          ))}
        <motion.div
          className="vr-words"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.9, delay: still ? 0 : 1.9, ease }}
        >
          <h1>
            Beyond
            <br />
            the frame
          </h1>
          <p>My work as a place you can walk into. It opens in a VR headset, on a computer and on a phone.</p>
          <Entrance headset={headset} />
        </motion.div>
      </section>

      <section className="vr-rooms" aria-label="The rooms">
        <h2>Four rooms</h2>
        <ul>
          {rooms.map((room, i) => (
            <motion.li
              key={room.name}
              initial={{ y: 80, rotate: i % 2 ? 2 : -2, opacity: 0 }}
              whileInView={{ y: 0, rotate: 0, opacity: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.9, ease }}
            >
              <div className="vr-room">
                <img src={room.image} alt={`The ${room.name} room`} loading="lazy" />
              </div>
              <h3>{room.name}</h3>
              <p>{room.text}</p>
            </motion.li>
          ))}
        </ul>
      </section>

      <section className="vr-how">
        <h2>Come in</h2>
        <div>
          <p>
            <strong>With a headset</strong>
            Open this page in the headset browser, press Enter VR Experience, then Enter VR when the doors are open.
          </p>
          <p>
            <strong>Without one</strong>
            Press Explore on Screen. On a computer, walk with W A S D and drag to look around. On a phone, tap the floor to walk.
          </p>
          <Entrance headset={headset} />
        </div>
      </section>

      <Footer />
    </main>
  );
}

export default Vr;
