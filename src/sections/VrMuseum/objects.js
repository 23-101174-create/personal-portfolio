import * as THREE from "three";
import { at, metals, sheet, slab } from "./devices";
import pouchArt from "../../assets/vr/mimix-pouch.webp";
import boxTop from "../../assets/vr/mimix-box-top.webp";
import boxSide from "../../assets/vr/mimix-box-side.webp";
import boxEnd from "../../assets/vr/mimix-box-end.webp";
import tubeArt from "../../assets/vr/mimix-tube.webp";
import posterArt from "../../assets/vr/mimix-poster.webp";
import pinArt from "../../assets/vr/mimix-pin.webp";
import billboardArt from "../../assets/vr/gouna-billboard.webp";
import frameArt from "../../assets/vr/gouna-frame.webp";
import archArt from "../../assets/vr/gouna-arch.webp";
import letterA from "../../assets/vr/salon-a-letter.webp";
import envelopeA from "../../assets/vr/salon-a-envelope.webp";
import largeFrontA from "../../assets/vr/salon-a-large-front.webp";
import largeBackA from "../../assets/vr/salon-a-large-back.webp";
import cardFrontA from "../../assets/vr/salon-a-card-front.webp";
import cardBackA from "../../assets/vr/salon-a-card-back.webp";
import letterB from "../../assets/vr/salon-b-letter.webp";
import envelopeB from "../../assets/vr/salon-b-envelope.webp";
import largeFrontB from "../../assets/vr/salon-b-large-front.webp";
import largeBackB from "../../assets/vr/salon-b-large-back.webp";
import cardFrontB from "../../assets/vr/salon-b-card-front.webp";
import cardBackB from "../../assets/vr/salon-b-card-back.webp";

const print = (kit, src, geometry, place, extra = {}) => kit.screens.push({ src, geometry, place, ...extra });

const pouch = (kit, place, h = 0.62) => {
  const w = h * 0.62;
  const side = [
    [0, 0],
    [0.045, 0],
    [0.15, 0.066],
    [0.84, 0.066],
    [0.95, 0.004],
    [1, 0],
  ];
  const inset = (v) => {
    const i = Math.max(1, side.findIndex(([y]) => y >= v));
    const [y0, a] = side[i - 1];
    const [y1, b] = side[i];
    return a + (b - a) * ((v - y0) / (y1 - y0 || 1));
  };
  const make = (flip) => {
    const geometry = new THREE.PlaneGeometry(w, h, 24, 34);
    const { position, uv } = geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i);
      const v = 1 - uv.getY(i);
      const edge = inset(v);
      const s = edge + u * (1 - edge * 2);
      const puff = Math.pow(Math.sin(Math.PI * u), 0.6) * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (v - 0.06) / 0.88)))), 0.6);
      position.setXYZ(i, (s - 0.5) * w, position.getY(i), puff * w * 0.17 + 0.002);
      uv.setX(i, s);
    }
    geometry.computeVertexNormals();
    if (flip) geometry.rotateY(Math.PI);
    return geometry;
  };
  print(kit, pouchArt, make(false), place, { lit: true });
  print(kit, pouchArt, make(true), place, { lit: true });
};

const sweetBox = (kit, place, w = 0.4) => {
  const l = w * 1.62;
  const d = w * 0.34;
  kit.add("satin", new THREE.BoxGeometry(w - 0.002, l - 0.002, d - 0.002), place, "#e9b3bf");
  print(kit, boxTop, sheet(w, l), at(place, 0, 0, d / 2), { lit: true });
  print(kit, boxSide, sheet(l, d), at(place, -w / 2, 0, 0, -Math.PI / 2, 0, Math.PI / 2), { lit: true });
  print(kit, boxSide, sheet(l, d), at(place, w / 2, 0, 0, Math.PI / 2, 0, -Math.PI / 2), { lit: true });
  print(kit, boxEnd, sheet(w, d), at(place, 0, -l / 2, 0, 0, Math.PI / 2), { lit: true });
};

const sweetTube = (kit, place, cap, h = 0.62) => {
  const r = h * 0.092;
  const geometry = new THREE.CylinderGeometry(r, r, h, 44, 1, true);
  const { uv, position } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) uv.setX(i, 0.5 + (position.getX(i) / r) * 0.46);
  print(kit, tubeArt, geometry, place, { lit: true });
  kit.add("satin", new THREE.CylinderGeometry(r * 1.12, r * 1.12, h * 0.045, 44), at(place, 0, h / 2 + h * 0.015, 0), cap);
  kit.add("satin", new THREE.CylinderGeometry(r * 0.99, r * 0.99, 0.006, 44), at(place, 0, -h / 2 + 0.003, 0), "#8fb9c4");
};

const badge = (kit, place, r = 0.11) => {
  const dome = new THREE.SphereGeometry(r * 1.5, 36, 12, 0, Math.PI * 2, 0, 0.73);
  dome.rotateX(Math.PI / 2).translate(0, 0, -r * 1.12);
  const { position, uv } = dome.attributes;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + (position.getX(i) / r) * 0.488, 0.5 + (position.getY(i) / r) * 0.488);
  print(kit, pinArt, dome, place, { lit: true });
  kit.add("satin", new THREE.CylinderGeometry(r * 0.99, r * 0.94, 0.016, 40), at(place, 0, 0, -0.008, 0, Math.PI / 2), metals.silver);
};

export const mimix = (kit, place, top) => {
  pouch(kit, at(place, -0.52, top + 0.36, 0.0, 0.2, -0.06));
  kit.add("satin", slab(0.2, 0.16, 0.012, 0.01), at(place, -0.52, top + 0.1, -0.06, 0.2, -0.3), metals.brass);
  sweetBox(kit, at(place, 0.06, top + 0.335, -0.06, -0.12, -0.2));
  sweetTube(kit, at(place, 0.5, top + 0.31, 0.02, 0.1), "#c4475f");
  sweetTube(kit, at(place, 0.72, top + 0.31, -0.14, -0.15), "#e8b64c");
  sweetTube(kit, at(place, 0.64, top + 0.058, 0.3, 0.35, Math.PI / 2 - 0.02, -0.0), "#c4475f", 0.5);
  badge(kit, at(place, -0.12, top + 0.1, 0.36, 0.1, -0.34));
  badge(kit, at(place, -0.86, top + 0.02, 0.32, 0.3, -Math.PI / 2 + 0.12), 0.09);
};

export const hangingPoster = (kit, place, h = 2.3) => {
  const w = h * 0.7214;
  print(kit, posterArt, sheet(w, h), place);
  kit.add("satin", new THREE.BoxGeometry(w, h, 0.008), at(place, 0, 0, -0.006), "#efe7df");
  [-1, 1].forEach((side) =>
    kit.add("satin", new THREE.CylinderGeometry(0.03, 0.03, w + 0.08, 20), at(place, 0, (side * (h + 0.03)) / 2, 0, 0, 0, Math.PI / 2), metals.night),
  );
  [-1, 1].forEach((side) =>
    kit.add("satin", new THREE.CylinderGeometry(0.004, 0.004, 1.1, 6), at(place, side * w * 0.42, h / 2 + 0.56, 0), metals.silver),
  );
};

export const cityLight = (kit, place) => {
  const w = 1.34;
  const h = 2.01;
  const y = 1.46;
  kit.add("satin", slab(w + 0.16, h + 0.16, 0.17, 0.045), at(place, 0, y, 0), metals.silver);
  kit.add("satin", sheet(w + 0.05, h + 0.05, 0.012), at(place, 0, y, 0.086), "#1b1516");
  print(kit, billboardArt, sheet(w, h), at(place, 0, y, 0.0875));
  [-1, 1].forEach((side) =>
    kit.add("satin", slab(0.1, 0.46, 0.09, 0.02), at(place, side * 0.42, 0.24, 0), metals.silver),
  );
  kit.add("satin", slab(1.3, 0.5, 0.05, 0.05), at(place, 0, 0.026, 0, 0, -Math.PI / 2), metals.silver);
};

export const framedPoster = (kit, place, h = 1.86) => {
  const w = h * 0.701;
  const edge = 0.1;
  [
    [w + edge * 2, edge, 0, (h + edge) / 2],
    [w + edge * 2, edge, 0, -(h + edge) / 2],
    [edge, h, (w + edge) / 2, 0],
    [edge, h, -(w + edge) / 2, 0],
  ].forEach(([a, b, x, y]) => kit.add("satin", slab(a, b, 0.09, 0.006, 0.005), at(place, x, y, 0), "#1c1717"));
  kit.add("satin", sheet(w, h), at(place, 0, 0, -0.02), "#1c1717");
  print(kit, frameArt, sheet(w, h), at(place, 0, 0, 0.004));
};

export const cap = (kit, place, r = 0.27) => {
  const crown = new THREE.SphereGeometry(r, 48, 26, 0, Math.PI * 2, 0, Math.PI / 2);
  const { position } = crown.attributes;
  for (let i = 0; i < position.count; i++) {
    const z = position.getZ(i);
    const y = position.getY(i) / r;
    position.setXYZ(i, position.getX(i) * 0.9, y * r * 0.98, z * (z > 0 ? 1.02 : 1.1));
  }
  crown.computeVertexNormals();
  kit.add("satin", crown, place, "#f1ece6");
  [0, 1, 2].forEach((i) => {
    const seam = new THREE.TorusGeometry(r * 1.003, 0.0018, 4, 40, Math.PI);
    const { position: p } = seam.attributes;
    const turn = (i * Math.PI) / 3 + Math.PI / 2;
    for (let j = 0; j < p.count; j++) {
      const x = p.getX(j) * Math.cos(turn);
      const z = p.getX(j) * Math.sin(turn);
      p.setXYZ(j, x * 0.9, p.getY(j) * 0.98, z * (z > 0 ? 1.02 : 1.1));
    }
    kit.add("satin", seam, place, "#d9d1c8");
  });
  kit.add("satin", new THREE.SphereGeometry(r * 0.075, 20, 10), at(place, 0, r * 0.985, 0), "#8a6039");
  const brim = new THREE.PlaneGeometry(1, 1, 36, 10);
  const { position: b } = brim.attributes;
  for (let i = 0; i < b.count; i++) {
    const u = b.getX(i) * 2;
    const t = 0.5 - b.getY(i);
    const a = u * 1.05;
    const reach = 1 + t * 0.85 * Math.pow(Math.cos(u * 1.5), 1.1);
    b.setXYZ(i, Math.sin(a) * r * 0.9 * reach, -Math.pow(Math.abs(u), 2) * 0.012 - t * 0.028 - Math.pow(u, 2) * t * 0.05 + 0.012, Math.cos(a) * r * 1.02 * reach);
  }
  brim.computeVertexNormals();
  kit.add("satin", brim.clone(), at(place, 0, 0, 0), "#8a6039");
  kit.add("satin", brim, at(place, 0, -0.008, 0), "#6d4a2b");
  const patch = new THREE.PlaneGeometry(0.19, 0.27, 14, 18);
  const { position: p } = patch.attributes;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const a = 0.22 + (p.getY(i) / 0.27 + 0.5) * 0.86;
    const ring = Math.cos(a);
    const s = x / (0.9 * r * Math.max(0.45, ring));
    p.setXYZ(i, Math.sin(s) * ring * r * 0.905, Math.sin(a) * r * 0.985, Math.cos(s) * ring * r * 1.028);
  }
  patch.computeVertexNormals();
  print(kit, archArt, patch, place, { lit: true, clear: true });
};

const paper = (kit, place, src, w, h, tone, thick = 0.006) => {
  kit.add("satin", new THREE.BoxGeometry(w, h, thick), at(place, 0, 0, -thick / 2 - 0.0008), tone);
  print(kit, src, sheet(w, h), place);
};

const stack = (kit, place, src, w, h, high = 0.06) => {
  for (let i = 0; i < 6; i++) {
    const shift = ((i * 37) % 7) / 1400;
    kit.add("satin", new THREE.BoxGeometry(w - shift, high / 6 - 0.0012, h - shift), at(place, 0, (high / 6) * (i + 0.5), 0), i % 2 ? "#e4ddd8" : "#f6f1ed");
  }
  print(kit, src, sheet(w, h), at(place, 0, high + 0.001, 0, 0, -Math.PI / 2));
};

const sets = {
  rose: { letter: letterA, envelope: envelopeA, front: largeFrontA, back: largeBackA, card: cardFrontA, reverse: cardBackA, tone: "#c79293", pale: "#f7e6e5", tall: true },
  mono: { letter: letterB, envelope: envelopeB, front: largeFrontB, back: largeBackB, card: cardFrontB, reverse: cardBackB, tone: "#efebe8", pale: "#f5f2ef", tall: false },
};

export const stationery = (kit, place, top, name) => {
  const set = sets[name];
  const stand = (x, z, turn, lean, y) => at(place, x, top + y, z, turn, lean);
  paper(kit, stand(0, -0.2, 0, -0.16, 0.36), set.letter, 0.495, 0.7, set.pale);
  paper(kit, stand(-0.56, -0.14, 0.28, -0.16, 0.315), set.front, 0.43, 0.61, set.tone, 0.012);
  paper(kit, stand(0.56, -0.14, -0.28, -0.16, 0.315), set.back, 0.43, 0.61, set.tone, 0.012);
  [0, -0.56, 0.56].forEach((x) =>
    kit.add("satin", slab(0.16, 0.03, 0.05, 0.008), at(place, x, top + 0.016, x ? -0.08 : -0.14, x ? -Math.sign(x) * 0.28 : 0), metals.brass),
  );
  paper(kit, at(place, -0.5, top + 0.024, 0.24, 0.16, -Math.PI / 2 + 0.05), set.envelope, 0.44, 0.231, set.tone, 0.01);
  const w = set.tall ? 0.16 : 0.27;
  const h = set.tall ? 0.247 : 0.159;
  stack(kit, at(place, 0.02, top, 0.25, -0.08), set.card, w, h);
  stack(kit, at(place, set.tall ? 0.28 : 0.38, top, 0.25, -0.2), set.reverse, w, h);
  kit.add("satin", new THREE.CylinderGeometry(0.007, 0.007, 0.36, 8), at(place, 0.66, top + 0.008, 0.22, 0.5, Math.PI / 2), "#f4f0ec");
  kit.add("satin", new THREE.ConeGeometry(0.007, 0.03, 8), at(place, 0.66, top + 0.008, 0.22, 0.5, Math.PI / 2).multiply(new THREE.Matrix4().makeTranslation(0, 0.195, 0)), "#c99f74");
};
