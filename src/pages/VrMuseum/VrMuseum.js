import { useMemo } from "react";
import Logo from "../../components/Logo/Logo";
import Pill from "../../components/Pill/Pill";
import { portfolio } from "../../data/exhibition";
import Museum from "../../sections/VrMuseum/Museum";
import "./VrMuseum.css";

const canRender = () => {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
};

function VrMuseum() {
  const full = useMemo(canRender, []);

  return (
    <main className="vrm-page">
      {full ? (
        <Museum />
      ) : (
        <div className="vrm-intro">
          <h1>
            Beyond
            <br />
            <span>the frame.</span>
          </h1>
          <p>This browser can't open the 3D exhibition, but all the work is on my portfolio.</p>
          <div className="vrm-buttons">
            <Pill text="See the projects" href={`${portfolio}projects`} arrow="right" />
          </div>
        </div>
      )}
      <a href={portfolio} className="vrm-logo" aria-label="Back to my portfolio">
        <Logo />
      </a>
    </main>
  );
}

export default VrMuseum;
