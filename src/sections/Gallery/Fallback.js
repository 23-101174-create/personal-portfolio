import { Link } from "react-router-dom";
import Pill from "../../components/Pill/Pill";
import areas from "../../data/gallery";

function Fallback() {
  return (
    <section className="ex-list" id="project-gallery">
      <p className="ex-list-tag">The Rawda exhibition</p>
      <h1>
        Welcome to my <span>creative world.</span>
      </h1>
      {areas.map((area, a) => (
        <div key={area.name} className="ex-list-room">
          <h2>
            <em>room {String(a + 1).padStart(2, "0")}</em>
            {area.name}
          </h2>
          <div className="ex-list-grid">
            {area.pieces.map((piece) => (
              <Link key={piece.id} to={`/projects/${piece.slug}`} className="ex-list-item">
                <img
                  src={piece.src}
                  width={piece.width}
                  height={piece.height}
                  alt={piece.title}
                  loading="lazy"
                />
                <span>{piece.title}</span>
                <em>{piece.caption || piece.category}</em>
              </Link>
            ))}
          </div>
        </div>
      ))}
      <div className="ex-list-end">
        <h2>Thanks for exploring my world.</h2>
        <div>
          <Pill text="Explore all projects" to="/projects" arrow="right" />
          <Pill text="Let's work together" to="/contact" arrow="up-right" color="dark" />
        </div>
      </div>
    </section>
  );
}

export default Fallback;
