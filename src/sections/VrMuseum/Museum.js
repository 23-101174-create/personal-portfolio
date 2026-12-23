import { useEffect, useRef, useState } from "react";
import Pill from "../../components/Pill/Pill";
import { portfolio } from "../../data/exhibition";
import { wings } from "./exhibit";
import { hasHeadset } from "./headset";
import { createMuseum } from "./engine";

const notes = {
  checking: "Checking for a VR headset…",
  yes: "A VR headset is ready. Press Enter VR and put it on.",
  no: "No VR headset found here, so you can walk around on this screen. To see it in VR, open this page in a headset browser like Meta Quest Browser.",
  insecure: "VR only works over a secure https link. You can still walk around on this screen.",
};

function Museum() {
  const canvas = useRef(null);
  const museum = useRef(null);
  const [ready, setReady] = useState(false);
  const [support, setSupport] = useState("checking");
  const [view, setView] = useState({ phase: "idle", location: "Welcome hall", sound: true, presenting: false, seated: false });
  const [work, setWork] = useState(null);
  const [image, setImage] = useState(0);
  const [menu, setMenu] = useState(false);
  const [flat] = useState(() => window.matchMedia("(max-width: 899px), (pointer: coarse)").matches);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 899px)").matches;
    let alive = true;
    const engine = createMuseum({
      canvas: canvas.current,
      calm,
      small,
      flat,
      hooks: {
        onReady: () => alive && setReady(true),
        onState: (next) => {
          setView({
            phase: next.phase,
            location: next.location,
            sound: next.sound,
            presenting: next.presenting,
            seated: next.seated,
          });
          if ("work" in next) {
            setWork(next.work);
            setImage(0);
          }
        },
        onLeave: () => window.location.assign(portfolio),
      },
    });
    museum.current = engine;
    const keyDown = (e) => {
      if (e.target.closest?.("button, a") && ["Enter", "Space"].includes(e.code)) return;
      engine.desk.key(e, true);
    };
    const keyUp = (e) => engine.desk.key(e, false);
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);
    window.addEventListener("blur", engine.desk.blur);

    hasHeadset().then((found) => {
      if (!alive) return;
      if (found) setSupport("yes");
      else setSupport(window.isSecureContext || !navigator.xr ? "no" : "insecure");
    });

    return () => {
      alive = false;
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      window.removeEventListener("blur", engine.desk.blur);
      engine.dispose();
      museum.current = null;
    };
  }, [flat]);

  useEffect(() => {
    if (!ready) return;
    const screen = window.location.hash === "#screen";
    window.history.replaceState(window.history.state, "", window.location.pathname);
    if (!screen) return;
    museum.current.explore();
    const wake = () => museum.current && museum.current.wake();
    const first = { once: true };
    window.addEventListener("pointerup", wake, first);
    window.addEventListener("keydown", wake, first);
    return () => {
      window.removeEventListener("pointerup", wake);
      window.removeEventListener("keydown", wake);
    };
  }, [ready]);

  useEffect(() => {
    if (!work) return;
    const close = (e) => {
      if (e.key === "Escape") museum.current.closeWork();
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [work]);

  const enterVr = async () => {
    try {
      await museum.current.enterVr();
    } catch {
      setSupport("no");
    }
  };
  const act = (id) => {
    setMenu(false);
    museum.current.act(id);
  };
  const shown = work && (work.images[image] || work.main);

  return (
    <section className="vrm">
      <canvas
        ref={canvas}
        className="vrm-canvas"
        aria-label="RAWDA Beyond the Frame, a 3D exhibition of my work with four rooms"
        onPointerDown={(e) => museum.current && museum.current.desk.down(e)}
        onPointerMove={(e) => museum.current && museum.current.desk.move(e)}
        onPointerUp={(e) => museum.current && museum.current.desk.up(e)}
        onPointerCancel={(e) => museum.current && museum.current.desk.up(e)}
        onPointerLeave={() => museum.current && museum.current.desk.leave()}
      />

      <div className={view.phase === "idle" ? "vrm-intro" : "vrm-intro is-gone"} inert={view.phase !== "idle"}>
        <h1>
          Beyond
          <br />
          <span>the frame.</span>
        </h1>
        <p>
          An exhibition of my work you can walk through. The apps are on phones, the websites are on laptops and the 3D models
          are right in front of you. Point at any piece to open it and see all its screens.
        </p>
        <div className="vrm-buttons">
          {!ready && <Pill text="Opening the doors…" color="dark" />}
          {ready && support === "yes" && <Pill text="Enter VR" arrow="right" onClick={enterVr} />}
          {ready && (
            <Pill
              text={flat ? "Explore here" : "Explore on desktop"}
              color={support === "yes" ? "cream" : "pink"}
              onClick={() => museum.current.explore()}
            />
          )}
        </div>
        <p className="vrm-note" aria-live="polite">
          {notes[support]}
        </p>
        <dl className="vrm-keys">
          <div>
            <dt>In VR</dt>
            <dd>Point at the floor and press the trigger to walk there, or use the left stick. The right stick turns. Press B to bring the menu in front of you.</dd>
          </div>
          <div>
            <dt>{flat ? "On this screen" : "On desktop"}</dt>
            <dd>{flat ? "Drag to look, tap a piece to open it, tap the floor to walk." : "W A S D or click the floor to walk, drag to look, click a piece to open it, M for the menu."}</dd>
          </div>
        </dl>
        <p className="vrm-credit">
          Music: <a href="https://incompetech.com/">"Lobby Time"</a> by Kevin MacLeod, shortened to loop, under{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
        </p>
      </div>

      {view.phase === "intro" && !view.presenting && (
        <div className="vrm-skip">
          <Pill text="Skip intro" color="dark" onClick={() => museum.current.skip()} />
        </div>
      )}

      {view.phase === "explore" && !view.presenting && !flat && (
        <p className="vrm-hint">
          {view.seated ? "Drag to look · click START · Esc to get out" : "W A S D or click the floor to walk · drag to look · click to open"}
        </p>
      )}

      {view.phase === "explore" && !view.presenting && flat && (
        <div className="vrm-bar">
          {view.seated ? (
            <button type="button" className="vrm-menu-btn" onClick={() => act("get-up")}>
              Exit Cockpit
            </button>
          ) : (
            <p>{view.location}</p>
          )}
          <button type="button" className="vrm-menu-btn" onClick={() => setMenu(!menu)} aria-expanded={menu}>
            {menu ? "Close" : "Menu"}
          </button>
        </div>
      )}

      {menu && flat && view.phase === "explore" && (
        <nav className="vrm-sheet" aria-label="Museum menu">
          <button type="button" onClick={() => act("home")}>
            Exhibition home
          </button>
          {wings.map((wing) => (
            <button key={wing.name} type="button" onClick={() => act(`go-${wing.wing}`)}>
              {wing.name}
            </button>
          ))}
          <button type="button" onClick={() => act("sound")}>
            Sound: {view.sound ? "on" : "off"}
          </button>
          <button type="button" onClick={() => act("reset")}>
            Reset position
          </button>
          <button type="button" onClick={() => act("portfolio")}>
            Portfolio home
          </button>
          <button type="button" onClick={() => act("exit")}>
            Leave the exhibition
          </button>
        </nav>
      )}

      {work && flat && (
        <div className="vrm-work" role="dialog" aria-modal="true" aria-label={work.title}>
          <div className="vrm-work-top">
            <p>{work.category}</p>
            <button type="button" onClick={() => museum.current.closeWork()}>
              Close
            </button>
          </div>
          <img src={shown.src} alt={shown.caption || work.title} />
          {work.images.length > 1 && (
            <div className="vrm-work-images">
              <button type="button" onClick={() => setImage((image - 1 + work.images.length) % work.images.length)}>
                ‹ Image
              </button>
              <span>
                {shown.caption ? `${shown.caption} · ` : ""}
                {image + 1} / {work.images.length}
              </span>
              <button type="button" onClick={() => setImage((image + 1) % work.images.length)}>
                Image ›
              </button>
            </div>
          )}
          <h2>{work.title}</h2>
          <p>{work.overview}</p>
          {work.role && <p>{work.role}</p>}
          {work.tools.length > 0 && <p className="vrm-work-tools">Tools: {work.tools.join(", ")}</p>}
          <div className="vrm-buttons">
            <Pill text="Previous" color="dark" onClick={() => museum.current.openWork(work.index - 1)} />
            <Pill text="Next" color="dark" onClick={() => museum.current.openWork(work.index + 1)} />
            {work.link && <Pill text="See project" arrow="up-right" href={`${portfolio}${work.link.slice(1)}`} />}
          </div>
        </div>
      )}
    </section>
  );
}

export default Museum;
