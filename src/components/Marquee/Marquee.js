import TextLoop from "../TextLoop/TextLoop";
import "./Marquee.css";

function Marquee() {
  return (
    <section className="marquee">
      <TextLoop className="marquee-loop" text="UI/UX Design ✦ UX Research ✦ Branding ✦ Visual Design ✦ 3D Design" />
    </section>
  );
}

export default Marquee;
