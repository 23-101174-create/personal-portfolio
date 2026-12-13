import Magnet from "../../components/Magnet/Magnet";
import Pill from "../../components/Pill/Pill";
import useMedia from "../../hooks/useMedia";
import Form from "./Form";
import Line from "./Words";
import "./Closing.css";

function Closing() {
  const wide = useMedia("(min-width: 900px)");

  return (
    <section className="sv-closing">
      <h2 aria-label="Let's make something good.">
        <Line>Let’s make</Line>
        <Line delay={0.08}>something</Line>
        <Line delay={0.16} className="is-pink">
          good.
        </Line>
      </h2>
      <Form number={0} room={wide ? 0.52 : 0.92} />
      <div className="sv-closing-end">
        <p>Have a brand, an app, a website or a 3D idea? Tell me about it and we can start from there.</p>
        <div>
          <Magnet strength={0.2}>
            <Pill text="Start a project" to="/contact" arrow="right" />
          </Magnet>
          <Magnet strength={0.2}>
            <Pill text="Explore my work" to="/projects" arrow="up-right" color="dark" />
          </Magnet>
        </div>
      </div>
    </section>
  );
}

export default Closing;
