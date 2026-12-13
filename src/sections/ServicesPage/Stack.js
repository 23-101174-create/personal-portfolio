import services from "../../data/services";
import useMedia from "../../hooks/useMedia";
import Form from "./Form";
import { Hello, Info } from "./Words";

function Stack() {
  const wide = useMedia("(min-width: 900px)");

  return (
    <section className="sv-stack">
      <Hello />
      <Form number={0} room={wide ? 0.48 : 0.92} />
      {services.map((service, i) => (
        <article key={service.id} className="sv-service">
          <Info service={service} number={i + 1} />
          <Form number={i + 1} room={wide ? 0.5 : 0.9} />
        </article>
      ))}
    </section>
  );
}

export default Stack;
