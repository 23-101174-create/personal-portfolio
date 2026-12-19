import * as THREE from "three";
import { body, colors, display, fit, loadImage, rounded, toTexture, wrap } from "./paint";
import { wings, works } from "./exhibit";

export function createPanel(width, height, pixels, front = false) {
  const canvas = document.createElement("canvas");
  canvas.width = pixels;
  canvas.height = Math.round((pixels * height) / width);
  const ctx = canvas.getContext("2d");
  const texture = toTexture(canvas);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      toneMapped: false,
      depthTest: !front,
      depthWrite: false,
    }),
  );
  mesh.renderOrder = front ? 60 : 30;
  const panel = { mesh, canvas, ctx, texture, buttons: [], area: null, hover: null, press: null, draw: () => {} };
  mesh.userData.panel = panel;

  const button = (id, x, y, w, h, label, { on = false, size = 30, align = "left", quiet = false, r = h / 2 } = {}) => {
    panel.buttons.push({ id, x, y, w, h });
    const lit = panel.hover === id;
    const down = panel.press === id;
    const inset = down ? 4 : 0;
    rounded(ctx, x + inset, y + inset, w - inset * 2, h - inset * 2, r);
    if (down) ctx.fillStyle = colors.cream;
    else if (lit) ctx.fillStyle = colors.milkshake;
    else if (on) ctx.fillStyle = colors.smoothie;
    else ctx.fillStyle = quiet ? "rgba(241,211,223,0.08)" : "rgba(241,211,223,0.12)";
    ctx.fill();
    if (!lit && !down) {
      ctx.lineWidth = 2;
      ctx.strokeStyle = on ? colors.milkshake : "rgba(241,211,223,0.35)";
      ctx.stroke();
    }
    ctx.fillStyle = lit || down ? colors.bg : on ? colors.cream : colors.sorbet;
    ctx.font = `600 ${size}px ${body}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = align;
    const tx = align === "center" ? x + w / 2 : x + h * 0.45;
    ctx.fillText(label, tx + (lit && align === "left" ? 10 : 0), y + h / 2 + 1, w - h * 0.8);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  };

  panel.redraw = () => {
    panel.buttons = [];
    panel.area = null;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    panel.draw({ ctx, w: canvas.width, h: canvas.height, button, area: (a) => (panel.area = a) });
    texture.needsUpdate = true;
  };

  panel.hit = (uv) => {
    const x = uv.x * canvas.width;
    const y = (1 - uv.y) * canvas.height;
    const found = panel.buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (found) return found.id;
    const a = panel.area;
    if (a && x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h) return "";
    return null;
  };

  panel.setHover = (id) => {
    if (panel.hover === id) return;
    panel.hover = id;
    panel.redraw();
  };

  panel.flash = (id) => {
    panel.press = id;
    panel.redraw();
    setTimeout(() => {
      panel.press = null;
      panel.redraw();
    }, 170);
  };

  panel.dispose = () => {
    mesh.geometry.dispose();
    mesh.material.dispose();
    texture.dispose();
  };

  return panel;
}

const card = (ctx, x, y, w, h, r = 36) => {
  rounded(ctx, x, y, w, h, r);
  ctx.fillStyle = "rgba(43,23,23,0.94)";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(246,186,214,0.55)";
  ctx.stroke();
};

export function createMenuButton(state) {
  const panel = createPanel(0.17, 0.062, 512, true);
  panel.draw = ({ ctx, w, h, button, area }) => {
    area({ x: 0, y: 0, w, h });
    button("open", 6, 6, w - 12, h - 12, "", { on: true });
    const lit = panel.hover === "open" || panel.press === "open";
    ctx.fillStyle = lit ? colors.bg : colors.cream;
    [0, 1, 2].forEach((i) => {
      rounded(ctx, 70, 66 + i * 24, 62, 9, 5);
      ctx.fill();
    });
    ctx.font = `400 74px ${display}`;
    ctx.textBaseline = "middle";
    ctx.fillText("MENU", 172, h / 2 - (state.location ? 14 : 0));
    ctx.font = `600 27px ${body}`;
    ctx.fillText(state.location, 174, h / 2 + 46, 290);
    ctx.textBaseline = "alphabetic";
  };
  panel.redraw();
  return panel;
}

export function createMenu(state) {
  const panel = createPanel(0.36, 0.585, 640, true);

  panel.draw = ({ ctx, w, h, button, area }) => {
    const p = state.opening;
    if (p <= 0) return;
    ctx.globalAlpha = p;
    area({ x: 0, y: 0, w, h });
    card(ctx, 4, 4, w - 8, h - 8);
    const shift = (1 - p) * 24;
    ctx.fillStyle = "rgba(241,211,223,0.75)";
    ctx.font = `600 22px ${body}`;
    ctx.fillText("You are in", 38, 66 + shift);
    ctx.fillStyle = colors.cream;
    ctx.font = `400 50px ${display}`;
    ctx.fillText(state.location.toUpperCase(), 38, 126 + shift, 410);
    button("close", 470, 48, 140, 70, "Close", { size: 26, align: "center" });

    const title = (text) => {
      ctx.fillStyle = colors.milkshake;
      ctx.font = `400 42px ${display}`;
      ctx.fillText(text, 38, 222 + shift);
    };

    const rows = (list, from, step = 98, tall = 84) =>
      list.forEach(([id, label, extra], i) =>
        button(id, 30, from + i * step + shift * (i + 1) * 0.4, w - 60, tall, label, { size: 32, ...extra }),
      );

    if (state.view === "main") {
      rows(
        [
          ["home", "Exhibition home"],
          ["explore", "Explore projects"],
          ["places", "Categories  ›"],
          ["sound", `Sound: ${state.sound ? "on" : "off"}`, { on: state.sound }],
          ["controls", "Controls  ›"],
          ["reset", "Reset position"],
          ["portfolio", "Portfolio home"],
          ["exit", state.presenting ? "Exit VR" : "Leave the exhibition", { on: true }],
        ],
        176,
        104,
        90,
      );
    }

    if (state.view === "places") {
      title("CATEGORIES");
      rows(
        [
          ["go-hall", "Welcome hall", { on: state.location === "Welcome hall" }],
          ...wings.map((wing) => [
            `go-${wing.wing}`,
            `${wing.name}  ·  ${wing.works.length}`,
            { on: state.location === wing.name },
          ]),
          ["back", "‹  Back"],
        ],
        264,
      );
    }

    if (state.view === "controls") {
      title("CONTROLS");
      ctx.fillStyle = colors.sorbet;
      ctx.font = `400 25px ${body}`;
      const lines = state.presenting
        ? ["Left stick: walk", "Right stick: turn", "Trigger: choose, or jump to a spot on the floor", "B or Y: open or close this menu"]
        : ["W A S D or arrows: walk and turn", "Drag: look around", "Click: open a piece or walk there", "M: menu   ·   Esc: close"];
      lines.forEach((line, i) => ctx.fillText(line, 38, 276 + i * 38 + shift, w - 76));
      const speed = ["Slow", "Normal", "Fast"][state.speed];
      rows(
        [
          ["speed", `Walking speed: ${speed}`],
          ["turn", `Turn step: ${state.turn}°`],
          ["vignette", `Comfort vignette: ${state.vignette ? "on" : "off"}`, { on: state.vignette }],
          ["back", "‹  Back"],
        ],
        440,
      );
    }
    ctx.globalAlpha = 1;
  };

  panel.redraw();
  return panel;
}

export function createLabel() {
  const panel = createPanel(0.62, 0.15, 1024);
  panel.mesh.renderOrder = 28;
  panel.mesh.material.depthTest = false;
  panel.show = (work) => {
    panel.draw = ({ ctx, w, h }) => {
      rounded(ctx, 0, 0, w, h, 40);
      ctx.fillStyle = colors.bg;
      ctx.fill();
      ctx.fillStyle = colors.milkshake;
      ctx.font = `400 74px ${display}`;
      ctx.fillText(work.title.toUpperCase(), 44, 104, w - 88);
      ctx.font = `600 36px ${body}`;
      ctx.fillStyle = colors.sorbet;
      ctx.fillText(`${work.category}   ·   press to open`, 46, 178, w - 92);
    };
    panel.redraw();
  };
  return panel;
}

export function createSkip() {
  const panel = createPanel(0.3, 0.075, 512, true);
  panel.draw = ({ button, area }) => {
    area({ x: 0, y: 0, w: 512, h: 128 });
    button("skip", 6, 6, 500, 116, "Skip intro", { size: 40, align: "center" });
  };
  panel.redraw();
  return panel;
}

export function createBoard({ max }) {
  const panel = createPanel(1.8, 1.055, 2048);
  panel.mesh.material.depthTest = false;
  const state = { mode: "project", work: null, image: 0, tab: 0, from: null };
  const big = new Map();

  const picture = (src, size) => {
    const key = `${src}|${size}`;
    if (big.has(key)) return big.get(key);
    big.set(key, null);
    loadImage(src, size).then((canvas) => {
      big.set(key, canvas);
      panel.redraw();
    });
    return null;
  };

  const drawProject = ({ ctx, w, h, button }) => {
    const { work } = state;
    const image = work.images[state.image] || work.main;
    const many = work.images.length > 1;
    const box = { x: 56, y: 56, w: 1220, h: many ? 880 : 1000 };
    const shown = picture(image.src, 1600);
    if (shown) {
      const spot = fit(box, image);
      ctx.drawImage(shown, spot.x, spot.y, spot.w, spot.h);
    } else {
      ctx.fillStyle = colors.sorbet;
      ctx.font = `600 34px ${body}`;
      ctx.textAlign = "center";
      ctx.fillText("Loading…", box.x + box.w / 2, box.y + box.h / 2);
      ctx.textAlign = "left";
    }
    if (many) {
      const count = work.images.length;
      const size = Math.min(150, 880 / count);
      const start = 666 - (size * count) / 2;
      work.images.forEach((item, i) => {
        const left = start + i * size;
        button(`image-${i}`, left + 5, 1024, size - 10, 122, "", { quiet: true, on: i === state.image, r: 16 });
        const thumb = picture(item.src, max);
        if (!thumb) return;
        const spot = fit({ x: left + 15, y: 1034, w: size - 30, h: 102 }, item);
        ctx.drawImage(thumb, spot.x, spot.y, spot.w, spot.h);
      });
      button("image-prev", 56, 1036, 100, 98, "‹", { size: 54, align: "center" });
      button("image-next", 1176, 1036, 100, 98, "›", { size: 54, align: "center" });
    }
    ctx.fillStyle = colors.sorbet;
    ctx.font = `600 30px ${body}`;
    ctx.textAlign = "center";
    const caption = [image.caption, many ? `${state.image + 1} of ${work.images.length}` : ""].filter(Boolean).join("   ·   ");
    ctx.fillText(caption, 666, many ? 992 : 1120, 1100);
    ctx.textAlign = "left";

    const x = 1340;
    const width = w - x - 60;
    button("close", w - 250, 50, 196, 80, "Close  ✕", { size: 30, align: "center" });
    if (state.from === "index") button("back", w - 470, 50, 200, 80, "‹  Back", { size: 30, align: "center" });
    ctx.fillStyle = colors.milkshake;
    ctx.font = `800 30px ${body}`;
    ctx.fillText(work.category.toUpperCase(), x, 210);
    ctx.fillStyle = colors.cream;
    ctx.font = `400 92px ${display}`;
    let y = wrap(ctx, work.title.toUpperCase(), x, 312, width, 100, 2);
    ctx.fillStyle = colors.sorbet;
    ctx.font = `400 33px ${body}`;
    y = wrap(ctx, work.overview, x, y + 22, width, 47, 6);
    if (work.role) {
      ctx.fillStyle = colors.milkshake;
      ctx.font = `800 26px ${body}`;
      ctx.fillText("MY PART", x, y + 40);
      ctx.fillStyle = colors.sorbet;
      ctx.font = `400 30px ${body}`;
      y = wrap(ctx, work.role, x, y + 84, width, 42, 4);
    }
    const rows = [...(work.tools.length ? [["Tools", work.tools.join(", ")]] : []), ...work.facts];
    rows.slice(0, 4).forEach(([label, value]) => {
      if (y > 960) return;
      ctx.fillStyle = colors.milkshake;
      ctx.font = `800 26px ${body}`;
      ctx.fillText(label.toUpperCase(), x, y + 46, 300);
      ctx.fillStyle = colors.cream;
      ctx.font = `600 30px ${body}`;
      ctx.fillText(value, x + 330, y + 46, width - 330);
      y += 52;
    });
    button("prev", x, 1060, 300, 84, "‹  Previous", { size: 30, align: "center" });
    button("next", w - 360, 1060, 300, 84, "Next  ›", { size: 30, align: "center" });
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(246,186,214,0.35)";
    ctx.beginPath();
    ctx.moveTo(x - 32, 60);
    ctx.lineTo(x - 32, h - 60);
    ctx.stroke();
  };

  const drawIndex = ({ ctx, w, button }) => {
    ctx.fillStyle = colors.cream;
    ctx.font = `400 96px ${display}`;
    ctx.fillText("EXPLORE PROJECTS", 70, 150);
    ctx.fillStyle = colors.sorbet;
    ctx.font = `400 32px ${body}`;
    ctx.fillText(`${works.length} pieces in four rooms. Choose one to open it here.`, 72, 205);
    button("close", w - 250, 70, 196, 80, "Close  ✕", { size: 30, align: "center" });
    let tx = 70;
    wings.forEach((wing) => {
      const width = 120 + wing.name.length * 17;
      button(`tab-${wing.wing}`, tx, 250, width, 80, wing.name, { size: 30, align: "center", on: state.tab === wing.wing });
      tx += width + 18;
    });
    const list = wings[state.tab].works;
    const step = Math.min(186, 800 / Math.ceil(list.length / 2));
    list.forEach((work, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const x = 70 + col * 964;
      const y = 366 + row * step;
      button(`open-${work.index}`, x, y, 930, step - 12, "", { quiet: true, r: 34 });
      const thumb = picture(work.main.src, max);
      if (thumb) {
        const spot = fit({ x: x + 26, y: y + 12, w: 210, h: step - 36 }, work.main);
        ctx.drawImage(thumb, spot.x, spot.y, spot.w, spot.h);
      }
      const lit = panel.hover === `open-${work.index}`;
      ctx.fillStyle = lit ? colors.bg : colors.cream;
      ctx.font = `400 46px ${display}`;
      ctx.fillText(work.title.toUpperCase(), x + 270, y + step / 2 - 8, 620);
      ctx.fillStyle = lit ? colors.smoothie : colors.sorbet;
      ctx.font = `600 28px ${body}`;
      ctx.fillText(work.model ? "3D model" : `${work.images.length} picture${work.images.length > 1 ? "s" : ""}`, x + 272, y + step / 2 + 34);
    });
  };

  panel.draw = (ui) => {
    if (!state.work && state.mode === "project") return;
    ui.area({ x: 0, y: 0, w: ui.w, h: ui.h });
    card(ui.ctx, 6, 6, ui.w - 12, ui.h - 12, 48);
    if (state.mode === "index") drawIndex(ui);
    else drawProject(ui);
  };

  panel.state = state;
  panel.clear = () => big.clear();
  return panel;
}
