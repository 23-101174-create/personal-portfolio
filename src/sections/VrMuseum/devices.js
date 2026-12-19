import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { matrix } from "./bake";

export const at = (place, ...spot) => place.clone().multiply(matrix(...spot));

export const roundedShape = (w, h, r) => {
  const shape = new THREE.Shape();
  const x = w / 2;
  const y = h / 2;
  shape.moveTo(-x + r, -y);
  shape.lineTo(x - r, -y);
  shape.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  shape.lineTo(x, y - r);
  shape.absarc(x - r, y - r, r, 0, Math.PI / 2);
  shape.lineTo(-x + r, y);
  shape.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  shape.lineTo(-x, -y + r);
  shape.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return shape;
};

export const slab = (w, h, d, r, bevel = Math.min(d * 0.28, 0.008)) => {
  const geometry = new THREE.ExtrudeGeometry(roundedShape(w - bevel * 2, h - bevel * 2, Math.max(0.001, r - bevel)), {
    depth: d - bevel * 2,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 2,
    curveSegments: 7,
  });
  geometry.translate(0, 0, -d / 2 + bevel);
  return geometry;
};

export const sheet = (w, h, r = 0) => {
  if (!r) return new THREE.PlaneGeometry(w, h);
  const geometry = new THREE.ShapeGeometry(roundedShape(w, h, r), 8);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5);
  return geometry;
};

const post = (radius, length, sides = 20) => new THREE.CylinderGeometry(radius, radius, length, sides);

export const metals = {
  silver: "#c9c5c0",
  rose: "#c9a79c",
  natural: "#b5a898",
  night: "#3c3838",
  brass: "#d9a3b7",
  black: "#0b0909",
};

const picture = (kit, image, geometry, place) =>
  kit.screens.push({ src: image.src, geometry, place });

const contain = (w, h, image) => {
  const k = Math.min(w / image.width, h / image.height);
  return { w: image.width * k, h: image.height * k };
};

export const iphone = (kit, place, image, { h = 0.78, finish = metals.natural, island = true } = {}) => {
  const bezel = h * 0.017;
  const sh = h - bezel * 2;
  const sw = sh * 0.461;
  const w = sw + bezel * 2;
  const d = h * 0.055;
  const r = w * 0.178;
  kit.add("satin", slab(w, h, d, r, d * 0.2), place, finish);
  kit.add("gloss", sheet(w - bezel * 0.35, h - bezel * 0.35, r - bezel * 0.18), at(place, 0, 0, d / 2 + 0.0008), "#050404");
  if (image) picture(kit, image, sheet(sw, sh, r - bezel), at(place, 0, 0, d / 2 + 0.0016));
  if (image && island) {
    kit.add("gloss", sheet(w * 0.27, w * 0.078, w * 0.038), at(place, 0, sh / 2 - w * 0.085, d / 2 + 0.0024), "#020202");
    kit.add("gloss", new THREE.CircleGeometry(w * 0.018, 16), at(place, w * 0.095, sh / 2 - w * 0.085, d / 2 + 0.003), "#141c2c");
  }
  const back = at(place, 0, 0, 0, Math.PI);
  kit.add("satin", sheet(w * 0.965, h * 0.982, r * 0.95), at(back, 0, 0, d / 2 + 0.0008), finish);
  const pad = w * 0.46;
  const px = w / 2 - pad / 2 - w * 0.055;
  const py = h / 2 - pad / 2 - w * 0.055;
  kit.add("gloss", slab(pad, pad, d * 0.24, pad * 0.27), at(back, px, py, d / 2 + d * 0.1), finish);
  [
    [-0.22, 0.22],
    [-0.22, -0.22],
    [0.22, 0],
  ].forEach(([x, y]) => {
    const lens = at(back, px + pad * x, py + pad * y, d * 0.72, 0, Math.PI / 2);
    kit.add("satin", post(pad * 0.2, d * 0.22, 28), lens, finish);
    kit.add("gloss", post(pad * 0.165, d * 0.26, 28), lens, "#08090d");
    kit.add("gloss", post(pad * 0.07, d * 0.28, 20), lens, "#1d2740");
  });
  kit.add("gloss", post(pad * 0.08, d * 0.2, 20), at(back, px + pad * 0.22, py + pad * 0.32, d * 0.66, 0, Math.PI / 2), "#f4ead6");
  [
    [1, 0.1, 0.13],
    [-1, 0.24, 0.045],
    [-1, 0.15, 0.08],
    [-1, 0.05, 0.08],
  ].forEach(([side, y, length]) =>
    kit.add("satin", slab(d * 0.3, h * length, d * 0.3, d * 0.12), at(place, (side * w) / 2, h * y, 0), finish),
  );
  return { w, h };
};

const keyboard = (kit, place, w, d) => {
  const cols = 13;
  const rows = 5;
  const key = w / cols;
  kit.add("satin", sheet(w * 1.03, d * 1.06, 0.01), at(place, 0, 0.001, 0, 0, -Math.PI / 2), "#151112");
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      if (j === rows - 1 && i > 3 && i < 8) continue;
      kit.add(
        "satin",
        new THREE.BoxGeometry(key * 0.84, 0.005, (d / rows) * 0.82),
        at(place, -w / 2 + key * (i + 0.5), 0.0035, -d / 2 + (d / rows) * (j + 0.5)),
        "#2a2324",
      );
    }
  }
  kit.add(
    "satin",
    new THREE.BoxGeometry(key * 3.84, 0.005, (d / rows) * 0.82),
    at(place, -w / 2 + key * 6, 0.0035, d / 2 - d / rows / 2),
    "#2a2324",
  );
};

export const laptop = (kit, place, image, { w = 0.98, finish = metals.silver } = {}) => {
  const ratio = Math.min(1.62, Math.max(1.3, image.width / image.height));
  const bezel = 0.018;
  const sw = w - bezel * 2;
  const sh = sw / ratio;
  const h = sh + bezel * 2 + 0.012;
  const deep = 0.64;
  kit.add("satin", slab(w, deep, 0.026, 0.035), at(place, 0, 0.018, 0, 0, -Math.PI / 2), finish);
  keyboard(kit, at(place, 0, 0.0318, -0.1), w * 0.86, 0.27);
  kit.add("satin", sheet(w * 0.36, 0.2, 0.012), at(place, 0, 0.0322, 0.185, 0, -Math.PI / 2), "#b3aca6");
  const lid = at(place, 0, 0.032, -deep / 2 + 0.012, 0, -0.26);
  kit.add("satin", slab(w, h, 0.016, 0.035), at(lid, 0, h / 2, -0.008), finish);
  kit.add("gloss", sheet(w - 0.006, h - 0.006, 0.032), at(lid, 0, h / 2, 0.0008), "#070505");
  const fit = contain(sw, sh, image);
  picture(kit, image, sheet(fit.w, fit.h, 0.012), at(lid, 0, h / 2 + 0.004, 0.0018));
  kit.add("satin", post(0.011, w * 0.78, 16), at(place, 0, 0.033, -deep / 2 + 0.008, 0, 0, Math.PI / 2), "#4a4443");
  return { w, h: h + 0.05 };
};

export const monitor = (kit, place, image, { w = 1.12, finish = metals.silver } = {}) => {
  const ratio = Math.max(1.22, image.width / image.height);
  const bezel = 0.016;
  const sw = w - bezel * 2;
  const sh = sw / ratio;
  const h = sh + bezel * 2;
  const y = 0.19 + h / 2;
  kit.add("satin", slab(w, h, 0.028, 0.028), at(place, 0, y, 0), finish);
  kit.add("gloss", sheet(w - 0.006, h - 0.006, 0.025), at(place, 0, y, 0.0148), "#060404");
  const fit = contain(sw, sh, image);
  picture(kit, image, sheet(fit.w, fit.h, 0.01), at(place, 0, y, 0.0158));
  kit.add("satin", slab(0.2, 0.42, 0.014, 0.012), at(place, 0, 0.215, -0.08, 0, 0.2), finish);
  kit.add("satin", slab(0.3, 0.26, 0.012, 0.03), at(place, 0, 0.007, -0.06, 0, -Math.PI / 2), finish);
  keyboard(kit, at(place, 0, 0.004, 0.27), 0.52, 0.17);
  return { w, h: y + h / 2 };
};

export const tablet = (kit, place, image, { w = 0.72, finish = metals.rose } = {}) => {
  const bezel = 0.026;
  const sw = w - bezel * 2;
  const sh = (sw * image.height) / image.width;
  const h = sh + bezel * 2;
  kit.add("satin", slab(w, h, 0.02, 0.045), place, finish);
  kit.add("gloss", sheet(w - 0.006, h - 0.006, 0.042), at(place, 0, 0, 0.0108), "#060404");
  picture(kit, image, sheet(sw, sh, 0.018), at(place, 0, 0, 0.0118));
  return { w, h };
};

export const television = (kit, place, image, { w = 2.1, center = 1.62 } = {}) => {
  const h = (w * image.height) / image.width;
  kit.add("satin", slab(w + 0.03, h + 0.03, 0.035, 0.014), at(place, 0, center, 0), metals.night);
  kit.add("gloss", sheet(w + 0.022, h + 0.022, 0.01), at(place, 0, center, 0.0182), "#040303");
  picture(kit, image, sheet(w, h), at(place, 0, center, 0.0192));
  kit.add("satin", slab(w * 0.5, h * 0.5, 0.05, 0.03), at(place, 0, center - h * 0.1, -0.035), "#1a1616");
  const top = center - h / 2 - 0.17;
  [-1, 1].forEach((side) => {
    kit.add("satin", new THREE.BoxGeometry(0.03, 0.16, 0.05), at(place, side * w * 0.36, top + 0.09, 0), metals.night);
    kit.add("satin", slab(0.05, 0.3, 0.014, 0.02), at(place, side * w * 0.36, top + 0.008, 0, 0, -Math.PI / 2), metals.night);
  });
  kit.add("satin", new RoundedBoxGeometry(w * 0.5, 0.06, 0.09, 3, 0.025), at(place, 0, top + 0.035, 0.14), "#1d1818");
  return { w, h, top };
};

export const watch = (kit, place, image, { h = 0.4, finish = metals.silver, band = "#8a3a4a" } = {}) => {
  const w = h * 0.845;
  const d = h * 0.24;
  const r = w * 0.29;
  kit.add("satin", slab(w, h, d, r, d * 0.3), place, finish);
  kit.add("gloss", sheet(w * 0.93, h * 0.94, r * 0.9), at(place, 0, 0, d / 2 + 0.001), "#030303");
  const sw = w * 0.86;
  picture(kit, image, sheet(sw, (sw * image.height) / image.width, sw * 0.24), at(place, 0, 0, d / 2 + 0.002));
  kit.add("satin", post(h * 0.06, h * 0.06, 24), at(place, w / 2 + h * 0.02, h * 0.16, 0, 0, 0, Math.PI / 2), finish);
  kit.add("satin", slab(h * 0.02, h * 0.22, d * 0.35, 0.004), at(place, w / 2 + 0.002, -h * 0.14, 0), finish);
  const loop = h * 0.62;
  const half = w * 0.36;
  const ring = new THREE.LatheGeometry(
    [
      [loop, -half],
      [loop + h * 0.035, -half * 0.94],
      [loop + h * 0.035, half * 0.94],
      [loop, half],
      [loop, -half],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    56,
  );
  ring.rotateZ(Math.PI / 2);
  kit.add("satin", ring, at(place, 0, 0, -loop + d * 0.1), band);
  return { w, h, loop };
};

export const cashMachine = (kit, place, image) => {
  const profile = new THREE.Shape();
  [
    [-0.4, 0.1],
    [0.36, 0.1],
    [0.36, 0.86],
    [0.46, 0.92],
    [0.46, 0.97],
    [0.15, 1.08],
    [0.02, 1.76],
    [0.26, 1.82],
    [0.3, 2.1],
    [0.22, 2.16],
    [-0.4, 2.16],
  ].forEach(([z, y], i) => (i ? profile.lineTo(z, y) : profile.moveTo(z, y)));
  const body = new THREE.ExtrudeGeometry(profile, {
    depth: 0.98,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 2,
  });
  body.translate(0, 0, -0.49).rotateY(-Math.PI / 2);
  kit.add("satin", body, place, "#4b4040");
  [-1, 1].forEach((side) =>
    kit.add("satin", slab(0.94, 2.14, 0.05, 0.05), at(place, side * 0.535, 1.13, 0.0, Math.PI / 2), metals.silver),
  );
  kit.add("satin", new THREE.BoxGeometry(1.0, 0.1, 0.74), at(place, 0, 0.05, -0.03), "#171213");
  kit.add("glow", slab(0.94, 0.05, 0.02, 0.01), at(place, 0, 1.96, 0.288, 0, 0.12), "#f6dfe8");

  const face = at(place, 0, 1.42, 0.085 + 0.013, 0, -0.189);
  const sw = 0.8;
  const sh = (sw * image.height) / image.width;
  kit.add("gloss", slab(sw + 0.07, Math.min(0.68, sh + 0.05), 0.02, 0.02), at(face, 0, 0, 0.002), "#080606");
  picture(kit, image, sheet(sw, sh, 0.006), at(face, 0, 0, 0.0135));
  [-1, 1].forEach((side) =>
    [0.18, 0.06, -0.06, -0.18].forEach((y) =>
      kit.add("satin", slab(0.032, 0.045, 0.02, 0.006), at(face, side * 0.458, y, 0.006), metals.silver),
    ),
  );

  const shelf = at(place, 0, 1.032, 0.31, 0, -Math.PI / 2 + 0.341);
  kit.add("satin", slab(0.36, 0.27, 0.014, 0.014), at(shelf, -0.12, 0, 0.008), "#231b1c");
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 4; i++) {
      const tone = i < 3 ? "#d6d0ca" : ["#c25252", "#d3a84f", "#5f9a6c", "#8d8784"][j];
      kit.add(
        "satin",
        new RoundedBoxGeometry(i < 3 ? 0.062 : 0.085, 0.046, 0.018, 2, 0.006),
        at(shelf, -0.255 + i * 0.075 + (i === 3 ? 0.012 : 0), 0.092 - j * 0.06, 0.02),
        tone,
      );
    }
  }
  kit.add("satin", slab(0.23, 0.11, 0.03, 0.016), at(shelf, 0.27, 0.045, 0.014), metals.silver);
  kit.add("glow", slab(0.17, 0.026, 0.01, 0.006), at(shelf, 0.27, 0.045, 0.0295), "#f2c879");
  kit.add("gloss", slab(0.15, 0.012, 0.012, 0.004), at(shelf, 0.27, 0.045, 0.031), "#050404");
  kit.add("satin", slab(0.23, 0.07, 0.022, 0.014), at(shelf, 0.27, -0.075, 0.01), "#2b2223");
  kit.add("gloss", slab(0.18, 0.012, 0.012, 0.004), at(shelf, 0.27, -0.075, 0.018), "#050404");

  kit.add("satin", slab(0.56, 0.15, 0.03, 0.02), at(place, 0, 0.66, 0.385), metals.silver);
  kit.add("gloss", slab(0.46, 0.05, 0.02, 0.01), at(place, 0, 0.66, 0.398), "#060505");
  kit.add("satin", slab(0.86, 0.4, 0.014, 0.02), at(place, 0, 0.34, 0.376), "#584b4a");
  kit.add("satin", post(0.018, 0.02, 20), at(place, 0.34, 0.34, 0.388, 0, Math.PI / 2), metals.silver);
  return { w: 1.12, h: 2.2 };
};

export const cockpit = (kit, place, image) => {
  const dash = new THREE.Shape();
  [
    [-0.42, 0.62],
    [0.2, 0.58],
    [0.3, 0.72],
    [0.27, 0.9],
    [0.12, 0.99],
    [-0.42, 1.04],
  ].forEach(([z, y], i) => (i ? dash.lineTo(z, y) : dash.moveTo(z, y)));
  const body = new THREE.ExtrudeGeometry(dash, {
    depth: 1.86,
    bevelEnabled: true,
    bevelSize: 0.03,
    bevelThickness: 0.03,
    bevelSegments: 4,
  });
  body.translate(0, 0, -0.93).rotateY(-Math.PI / 2);
  kit.add("satin", body, place, "#2f2526");
  kit.add("satin", slab(1.84, 0.02, 0.012, 0.006), at(place, 0, 0.87, 0.312, 0, -0.2), metals.brass);
  [-0.62, -0.2, 0.2, 0.62].forEach((x) =>
    [0, 1, 2].forEach((i) =>
      kit.add("satin", new THREE.BoxGeometry(0.26, 0.008, 0.02), at(place, x, 0.765 + i * 0.026, 0.318), "#8d8380"),
    ),
  );
  const w = 1.34;
  const h = (w * image.height) / image.width;
  const face = at(place, 0.06, 1.04 + h / 2 + 0.02, 0.02, 0, -0.16);
  kit.add("satin", slab(w + 0.05, h + 0.05, 0.03, 0.04), face, "#171213");
  kit.add("gloss", sheet(w + 0.038, h + 0.038, 0.036), at(face, 0, 0, 0.0158), "#040303");
  picture(kit, image, sheet(w, h, 0.024), at(face, 0, 0, 0.0168));
  const wheel = at(place, -0.56, 0.93, 0.5, 0, -0.42);
  kit.add("satin", new THREE.TorusGeometry(0.2, 0.019, 14, 56), wheel, "#1d1617");
  kit.add("satin", new THREE.SphereGeometry(0.062, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), at(wheel, 0, 0, -0.01, 0, Math.PI / 2), "#2a2021");
  [0, 2.3, -2.3].forEach((turn) =>
    kit.add("satin", slab(0.036, 0.16, 0.018, 0.01), at(wheel, Math.sin(turn) * 0.12, -Math.cos(turn) * 0.12, 0, 0, 0, turn), metals.silver),
  );
  kit.add("satin", post(0.03, 0.26), at(wheel, 0, 0, -0.14, 0, Math.PI / 2), "#1d1617");
  return { w: 1.95, h: 1.7 };
};
