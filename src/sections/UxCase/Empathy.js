import { empathy, personas } from "../../data/campus";
import useStep from "./useStep";
import "./Empathy.css";

const corners = ["is-tl", "is-tr", "is-bl", "is-br"];

function Empathy() {
  const [ref, step] = useStep(5);

  const state = (i) => {
    if (i >= step) return "is-closed";
    return i === step - 1 ? "is-on" : "";
  };

  return (
    <section className="ux-empathy" ref={ref}>
      <div className="ux-empathy-stage">
        <h2>Unfolding Maya</h2>
        <div className={step === 0 ? "ux-fold" : "ux-fold is-straight"}>
          <div className="ux-fold-middle" />
          <img src={personas[0].photo} alt="Maya Hassan" />
          {empathy.map((part, i) => (
            <div key={part.name} className={`ux-flap ${corners[i]} ${state(i)}`}>
              <div className="ux-flap-in">
                <h3>{part.name}</h3>
              </div>
              <div className="ux-flap-out" />
            </div>
          ))}
        </div>
        {empathy.map((part, i) => (
          <ul key={part.name} className={`ux-voice ${corners[i]} ${state(i)}`}>
            {part.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

export default Empathy;
