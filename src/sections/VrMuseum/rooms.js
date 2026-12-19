import * as THREE from "three";
import { arcWall, cheek, matrix, sector, strip } from "./bake";
import { addBlocker, hallFrames, halls } from "./plan";
import { at, cashMachine, cockpit, iphone, laptop, metals, monitor, sheet, slab, tablet, television, watch } from "./devices";
import { colors } from "./paint";
import candies from "../../assets/vr/mimix-print.webp";
import salonPink from "../../assets/vr/salon-a-logo.webp";
import salonMono from "../../assets/vr/salon-b-logo.webp";
import { cap, cityLight, framedPoster, hangingPoster, mimix, stationery } from "./objects";

export const tone = {
  sorbet: colors.sorbet,
  dusty: "#bf8ea0",
  smoky: "#8b6268",
  mauve: "#986d74",
  plum: "#744c50",
  milkshake: colors.milkshake,
  rose: "#e9a3c4",
  cocoa: "#4f2c2b",
  night: colors.bg,
  wine: colors.smoothie,
};

const warm = "#fbdde9";

export const face = (frame, phi, r, y = 0, turn = 0) => {
  const spot = frame.at(phi, r, y);
  const way = frame.at(phi, 0).sub(frame.at(phi, 1));
  return matrix(spot.x, spot.y, spot.z, Math.atan2(way.x, way.z) + turn);
};

export const wall = (kit, frame, r, from, to, height, color, wash, gaps = []) => {
  const list = [...gaps].sort((a, b) => a.phi - b.phi);
  let edge = from;
  const solid = (a, b, y0, y1) => b - a > 0.001 && y1 - y0 > 0.001 && kit.add("baked", arcWall(frame, r, a, b, y0, y1), null, color, wash);
  list.forEach((gap) => {
    const a = gap.phi - gap.half;
    const b = gap.phi + gap.half;
    solid(edge, a, 0, height);
    solid(a, b, gap.top, height);
    if (gap.low) solid(a, b, 0, gap.low);
    if (gap.depth) {
      const low = gap.low || 0;
      const back = r + gap.depth;
      const inner = { top: 0.75, low: 0.1, height: gap.top };
      kit.add("baked", arcWall(frame, back, a, b, low, gap.top), null, gap.color || color, inner);
      kit.add("baked", cheek(frame, a, r, back, low, gap.top, 1), null, gap.color || color, inner);
      kit.add("baked", cheek(frame, b, r, back, low, gap.top, -1), null, gap.color || color, inner);
      kit.add("baked", sector(frame, r, back, a, b, gap.top, -1), null, gap.color || color);
      kit.add("baked", sector(frame, r, back, a, b, low + 0.004), null, gap.ground || color);
      kit.add("glow", strip(frame, r + 0.05, a + 0.01, b - 0.01, gap.top - 0.03, 0.016), null, gap.light || warm);
    }
    edge = b;
  });
  solid(edge, to, 0, height);
};

const bench = (kit, frame, { r0, r1, from, to, top, color, light = warm, plinth = tone.night }) => {
  kit.add("baked", sector(frame, r0, r1, from, to, top), null, color);
  kit.add("baked", arcWall(frame, r0, from, to, top - 0.09, top), null, color);
  kit.add("baked", arcWall(frame, r1, from, to, top - 0.09, top, true), null, color);
  kit.add("baked", sector(frame, r0, r1, from, to, top - 0.09, -1), null, plinth);
  [
    [from, -1],
    [to, 1],
  ].forEach(([phi, side]) => {
    kit.add("baked", cheek(frame, phi, r0, r1, top - 0.09, top, side), null, color);
    kit.add("baked", cheek(frame, phi - side * 0.02, r0 + 0.14, r1 - 0.06, 0, top - 0.09, side), null, plinth);
  });
  kit.add("baked", arcWall(frame, r0 + 0.14, from + 0.02, to - 0.02, 0, top - 0.09), null, plinth, { top: 0.9, low: 0.05, height: top - 0.09 });
  kit.add("baked", arcWall(frame, r1 - 0.06, from + 0.02, to - 0.02, 0, top - 0.09, true), null, plinth);
  kit.add("glow", strip(frame, r0 + 0.05, from + 0.01, to - 0.01, top - 0.102, 0.011), null, light);
  const middle = (r0 + r1) / 2;
  const deep = (r1 - r0) / 2;
  const count = Math.max(1, Math.ceil(((to - from) * middle) / (deep * 1.1)));
  for (let i = 0; i <= count; i++) {
    const spot = frame.at(from + ((to - from) * i) / count, middle);
    kit.mark(spot.x, spot.z, deep);
    addBlocker(spot.x, spot.z, deep);
  }
};

const drum = (kit, frame, phi, r, { size = 0.46, top = 1, color = tone.dusty, light = warm, cap: lid = metals.brass } = {}) => {
  const spot = frame.at(phi, r);
  kit.add("baked", new THREE.CylinderGeometry(size, size, top - 0.05, 56, 6, true), matrix(spot.x, 0.05 + (top - 0.05) / 2, spot.z), color, { top: 0.35, low: 0.55, height: top });
  kit.add("baked", new THREE.CylinderGeometry(size - 0.05, size - 0.05, 0.05, 40, 1, true), matrix(spot.x, 0.025, spot.z), tone.night);
  kit.add("satin", new THREE.CylinderGeometry(size + 0.025, size + 0.025, 0.035, 64), matrix(spot.x, top, spot.z), lid);
  [0.05, top - 0.035].forEach((y) =>
    kit.add("glow", new THREE.TorusGeometry(size + 0.004, 0.009, 6, 72), matrix(spot.x, y, spot.z, 0, Math.PI / 2), light),
  );
  kit.mark(spot.x, spot.z, size);
  addBlocker(spot.x, spot.z, size);
  return top + 0.018;
};

const panelBehind = (kit, frame, r, phi, half, y0, y1, color, light = warm) => {
  kit.add("baked", arcWall(frame, r, phi - half, phi + half, y0, y1), null, color, { top: 0.3, low: 0, height: y1 });
  kit.add("baked", cheek(frame, phi - half, r, r + 0.12, y0, y1, -1), null, color);
  kit.add("baked", cheek(frame, phi + half, r, r + 0.12, y0, y1, 1), null, color);
  kit.add("baked", sector(frame, r, r + 0.12, phi - half, phi + half, y1), null, color);
  kit.add("glow", strip(frame, r + 0.09, phi - half + 0.01, phi + half - 0.01, y1 + 0.012, 0.012), null, light);
  kit.add("glow", strip(frame, r + 0.09, phi - half + 0.01, phi + half - 0.01, y0 - 0.012, 0.012), null, light);
};

const photo = (kit, place, image, w, edge = tone.night) => {
  const h = (w * image.height) / image.width;
  kit.add("satin", slab(w + 0.07, h + 0.07, 0.045, 0.008), place, edge);
  kit.screens.push({ src: image.src, geometry: sheet(w, h), place: at(place, 0, 0, 0.0235) });
  return h;
};

const iphones = (kit, frame, phi, r, spots, top, options) =>
  spots.forEach(({ x, y, z = 0, turn = 0, lean = 0, roll = 0, image, h = 0.78 }) => {
    const base = face(frame, phi, r);
    iphone(kit, at(base, x, top + y + h / 2, z, turn, lean, roll), image, { h, ...options });
    const foot = at(base, x, 0, z);
    const spot = new THREE.Vector3().setFromMatrixPosition(foot);
    if (y > 0.07)
      kit.add("satin", new THREE.CylinderGeometry(0.016, 0.016, y + 0.06, 14), matrix(spot.x, top + y / 2 + 0.02, spot.z), metals.brass);
    kit.add("satin", new THREE.CylinderGeometry(0.11, 0.115, 0.016, 36), matrix(spot.x, top + 0.008, spot.z), metals.brass);
    kit.shadow(spot.x, spot.z, 0.5, 0.42, 0, top + 0.004);
  });

const spotlight = (frame, phi, r, height, power, extra = {}) => ({
  pos: frame.at(phi, r - 2.4, height - 0.3),
  aim: frame.at(phi, r, 1.25),
  color: "#fff9f5",
  power,
  cone: 0.62,
  fall: 0.05,
  ...extra,
});

export const roomLooks = [
  { wall: tone.sorbet, ground: "#6a3a3d", roof: "#f8e6ed", ambient: "#fff9f6", level: 0.78, wash: { top: 0.24, low: 0.05 }, strip: "#fff0f6", trim: metals.brass },
  { wall: tone.wine, ground: tone.cocoa, roof: tone.night, ambient: "#f2e6e2", level: 0.72, wash: { top: 0.75, low: 0.28 }, strip: "#ffc4dd", trim: metals.brass },
  { wall: tone.milkshake, ground: "#5f2431", roof: tone.sorbet, ambient: "#fff7f3", level: 0.66, wash: { top: 0.32, low: 0.08 }, strip: "#ffe6f0", trim: metals.silver },
  { wall: tone.cocoa, ground: "#472726", roof: tone.night, ambient: "#f2e6e2", level: 0.74, wash: { top: 0.5, low: 0.2 }, strip: "#ffc4dd", trim: metals.night },
];

const modelLights = {
  robot: "#5f95e8",
  "car-game": "#ff4a3d",
  "glass-perfume": "#ff8fb8",
  "game-house": "#e08a55",
  drone: "#b4c4e4",
  "exhibition-booth": "#f2c08e",
};

const branding = {
  phis: [-2.2, -1.46, -0.76, 0, 0.78, 1.5],
  gaps: [{ phi: 0, half: 0.35, top: 4.2, depth: 1, color: tone.wine, light: "#ffc4dd" }],
  lamps: (frame, height) => [
    ...[-2.2, -1.46, -0.76, 0.78, 1.5, 2.2].map((phi) => spotlight(frame, phi, 7, height, 0.62)),
    spotlight(frame, -0.14, 7.6, height, 0.7),
    spotlight(frame, 0.14, 7.6, height, 0.7),
  ],
  build: ({ kit, frame, add }) => {
    const [mono, rose, poster, sweets, billboard, hat] = branding.phis;
    [
      [mono, "mono", 0, salonMono, 0.75],
      [rose, "rose", 1, salonPink, 0.8],
    ].forEach(([phi, name, i, logo, ratio]) => {
      const half = 0.19;
      bench(kit, frame, { r0: 5.55, r1: 6.35, from: phi - half, to: phi + half, top: 0.9, color: tone.cocoa });
      panelBehind(kit, frame, 7.06, phi, 0.2, 0.5, 3.75, tone.wine);
      kit.screens.push({ src: logo, geometry: sheet(1.5, 1.5 * ratio), place: face(frame, phi, 6.93, 2.88), clear: true });
      const base = face(frame, phi, 5.95);
      stationery(kit, at(base, 0, 0.9, 0, 0, 0, 0, 1.3), 0, name);
      add(i, { phi, r: 5.95, y: 1.5, w: 2.3, h: 1.5, d: 0.9, ring: 1.25, plaque: at(face(frame, phi, 5.53, 0.7), 0, 0, 0.16) });
    });
    framedPoster(kit, face(frame, poster, 7.1, 2.05));
    panelBehind(kit, frame, 7.17, poster, 0.15, 0.95, 3.3, tone.milkshake);
    add(2, { phi: poster, r: 7, y: 2.05, w: 1.6, h: 2.1, d: 0.3, ring: 0.9, post: 6.35, side: 1.05 });
    bench(kit, frame, { r0: 6.5, r1: 7.75, from: sweets - 0.26, to: sweets + 0.26, top: 0.62, color: tone.cocoa, light: "#ffb9cf" });
    mimix(kit, at(face(frame, sweets, 7.0), 0.1, 0.62, 0, 0, 0, 0, 1.45), 0);
    hangingPoster(kit, face(frame, sweets, 8.02, 2.78), 2.3);
    add(3, { phi: sweets, r: 7.2, y: 1.7, w: 3, h: 3, d: 1, ring: 1.6, ringAt: 6.5, plaque: at(face(frame, sweets, 6.48, 0.4), 0, 0, 0.16) });
    cityLight(kit, face(frame, billboard, 6.35, 0, 0.12));
    const stand = frame.at(billboard, 6.35);
    kit.mark(stand.x, stand.z, 0.6);
    addBlocker(stand.x, stand.z, 0.75);
    add(4, { phi: billboard, r: 6.35, y: 1.46, w: 1.5, h: 2.3, d: 0.4, ring: 1, post: 5.95, side: 1.2 });
    const top = drum(kit, frame, hat, 5.9, { size: 0.5, top: 1.0, color: tone.dusty });
    cap(kit, face(frame, hat, 5.9, top + 0.06, 0.35), 0.38);
    panelBehind(kit, frame, 7.06, hat, 0.17, 0.95, 3.4, tone.wine);
    const shown = add(5, { phi: hat, r: 5.9, y: 1.25, w: 0.9, h: 0.9, d: 0.9, ring: 0.62, plaque: face(frame, hat, 5.9 - 0.51, 0.68) });
    photo(kit, face(frame, hat, 6.98, 2.42), shown.flat, 1.75);
    panelBehind(kit, frame, 7.06, 2.2, 0.16, 0.95, 3.4, tone.wine);
    photo(kit, face(frame, 2.2, 6.98, 2.17), { src: candies, width: 571, height: 810 }, 1.36, tone.sorbet);
    add(3, { phi: 2.2, r: 6.95, y: 2.17, w: 1.5, h: 2.1, d: 0.3, ring: 0.9, post: 6.3, side: 1.05 });
  },
};

const screensRoom = {
  phis: [-2.62, -2.16, -1.66, -1.16, -0.75, -0.27, 0.27, 0.75, 1.16, 1.66, 2.18, 2.62],
  gaps: [
    { phi: -2.62, half: 0.15, top: 3.3, depth: 0.4, color: tone.milkshake, light: "#ffe6f0" },
    { phi: -2.16, half: 0.18, top: 3.3, depth: 0.4, color: tone.milkshake, light: "#ffe6f0" },
    { phi: -1.66, half: 0.2, top: 3.3, depth: 0.4, color: tone.milkshake, light: "#ffe6f0" },
    { phi: 0, half: 0.46, top: 3.6, depth: 0.5, color: tone.cocoa },
    { phi: 2.18, half: 0.13, top: 2.9, depth: 0.75, color: tone.cocoa },
  ],
  lamps: (frame, height) => [
    ...screensRoom.phis.map((phi) => spotlight(frame, phi, 8.4, height, 1.5, { cone: 0.5 })),
    { pos: frame.move(0, 0, 4.8), power: 0.55, fall: 0.06, color: "#fff2ee" },
  ],
  build: ({ kit, frame, add, works }) => {
    const [jelly, batata, campus, genius, leo, netflix, home, spotify, trip, car, atm, clock] = screensRoom.phis;
    const shots = (i) => works[i].images;
    const step = (phi, half, r = 7.75, top = 0.62) => {
      bench(kit, frame, { r0: r - 0.42, r1: r + 0.42, from: phi - half, to: phi + half, top, color: tone.rose, light: "#ffc4dd" });
      return at(face(frame, phi, r - 0.44, top - 0.22), 0, 0, 0.16);
    };

    let tag = step(jelly, 0.11);
    iphones(kit, frame, jelly, 7.75, [
      { x: -0.27, y: 0.16, z: 0.04, turn: 0.2, lean: -0.06, image: shots(0)[0], h: 1.08 },
      { x: 0.36, y: 0.12, z: -0.06, turn: -0.24, lean: 0.02, image: shots(0)[1], h: 1 },
    ], 0.62, { finish: "#6d9fb0" });
    add(0, { phi: jelly, r: 7.75, y: 1.25, w: 1.5, h: 1.4, d: 0.8, ring: 1, plaque: tag });

    tag = step(batata, 0.13);
    iphones(kit, frame, batata, 7.75, [
      { x: -0.38, y: 0.08, z: 0.08, turn: 0.26, lean: -0.07, image: shots(1)[0], h: 1 },
      { x: 0.36, y: 0.3, z: -0.1, turn: -0.2, lean: -0.05, image: shots(1)[1], h: 1 },
    ], 0.62, { finish: metals.night });
    add(1, { phi: batata, r: 7.75, y: 1.3, w: 1.7, h: 1.5, d: 0.8, ring: 1.05, plaque: tag });

    tag = step(campus, 0.165);
    iphones(kit, frame, campus, 7.75, [
      { x: -0.72, y: 0.06, z: 0.1, turn: 0.4, lean: -0.06, image: shots(2)[1], h: 0.94 },
      { x: 0, y: 0.26, z: -0.12, turn: 0, lean: -0.05, image: shots(2)[0], h: 1.08 },
      { x: 0.72, y: 0.06, z: 0.1, turn: -0.4, lean: -0.06, image: shots(2)[2], h: 0.94 },
    ], 0.62, { finish: metals.natural, island: false });
    add(2, { phi: campus, r: 7.75, y: 1.3, w: 2.3, h: 1.5, d: 0.8, ring: 1.3, plaque: tag });

    [
      [genius, 3, metals.rose],
      [leo, 4, metals.silver],
    ].forEach(([phi, i, finish]) => {
      const top = drum(kit, frame, phi, 7.5, { size: 0.36, top: 0.94, color: tone.milkshake });
      const base = face(frame, phi, 7.5);
      kit.add("satin", new THREE.CylinderGeometry(0.02, 0.026, 0.3, 18), at(base, 0, top + 0.13, -0.03), metals.brass);
      const { h } = tablet(kit, at(base, 0, top + 0.43, 0.04, 0, -0.24), shots(i)[0], { w: 1.06, finish });
      add(i, { phi, r: 7.5, y: top + 0.43, w: 1.15, h: h + 0.2, d: 0.5, ring: 0.6, plaque: face(frame, phi, 7.5 - 0.37, 0.66) });
    });

    bench(kit, frame, { r0: 8.2, r1: 9.2, from: -0.43, to: 0.43, top: 0.52, color: tone.rose });
    [
      [netflix, 5],
      [home, 6],
    ].forEach(([phi, i]) => {
      const base = face(frame, phi, 8.75);
      const { w, h, top } = television(kit, base, shots(i)[0], { w: 2.5, center: 1.56 });
      kit.add("satin", slab(w * 0.86, 0.5, Math.max(0.03, top - 0.52), 0.02), at(base, 0, (top + 0.52) / 2, 0, 0, -Math.PI / 2), tone.night);
      add(i, { phi, r: 8.75, y: 1.56, w: w + 0.1, h: h + 0.2, d: 0.4, ring: 1.45, ringAt: 8.2, plaque: at(face(frame, phi, 8.18, 0.32), 0, 0, 0.16) });
    });

    [
      [spotify, 7, monitor, 1.5],
      [trip, 8, laptop, 1.25],
    ].forEach(([phi, i, make, w]) => {
      bench(kit, frame, { r0: 7.1, r1: 7.95, from: phi - 0.125, to: phi + 0.125, top: 0.78, color: tone.milkshake });
      const base = face(frame, phi, 7.55, 0.78);
      const { h } = make(kit, base, shots(i)[0], { w });
      const foot = new THREE.Vector3().setFromMatrixPosition(base);
      kit.shadow(foot.x, foot.z, w * 1.15, 0.9, 0, 0.786);
      add(i, { phi, r: 7.5, y: 0.78 + h / 2, w: w + 0.1, h: h + 0.1, d: 0.7, ring: 1.1, plaque: at(face(frame, phi, 7.08, 0.56), 0, 0, 0.16) });
    });

    const drive = frame.at(car, 7.45);
    kit.add("baked", new THREE.CylinderGeometry(1.25, 1.3, 0.12, 64, 1, true), matrix(drive.x, 0.06, drive.z), tone.night);
    kit.add("baked", new THREE.CircleGeometry(1.25, 64), matrix(drive.x, 0.12, drive.z, 0, -Math.PI / 2), tone.cocoa);
    kit.add("glow", new THREE.TorusGeometry(1.27, 0.012, 6, 96), matrix(drive.x, 0.115, drive.z, 0, Math.PI / 2), "#ffc4dd");
    kit.mark(drive.x, drive.z, 1.3);
    addBlocker(drive.x, drive.z, 1.25);
    const seat = face(frame, car, 7.55, 0.12);
    cockpit(kit, seat, shots(9)[0]);
    [-0.7, 0.7].forEach((x) => kit.add("satin", slab(0.1, 0.6, 0.4, 0.03), at(seat, x, 0.31, -0.1), tone.night));
    add(9, { phi: car, r: 7.45, y: 1.15, w: 2.1, h: 1.5, d: 1, ring: 1.42, plaque: at(face(frame, car, 6.1, 0.62), 0, 0, 0, 0, -0.5), leg: 0.6 });

    cashMachine(kit, face(frame, atm, 8.98, 0.02), shots(10)[0]);
    const machine = frame.at(atm, 8.9);
    kit.mark(machine.x, machine.z, 0.7);
    addBlocker(machine.x, machine.z, 0.62);
    add(10, { phi: atm, r: 8.9, y: 1.15, w: 1.15, h: 2.2, d: 1, ring: 0.85, ringAt: 8.55, post: 8.15, side: 1 });

    const top = drum(kit, frame, clock, 7.6, { size: 0.58, top: 0.86, color: tone.milkshake });
    [
      [-0.36, 0.06, 0.34, 0, "#7d3646"],
      [0, -0.14, 0, 1, "#3a3230"],
      [0.36, 0.06, -0.34, 2, "#c8aaa0"],
    ].forEach(([x, z, turn, i, band]) => {
      const high = i === 1 ? 0.24 : 0.02;
      const base = at(face(frame, clock, 7.6), x, top, z);
      const spot = new THREE.Vector3().setFromMatrixPosition(base);
      kit.add("satin", new THREE.CylinderGeometry(0.1, 0.1, high + 0.02, 32), matrix(spot.x, top + high / 2, spot.z), metals.brass);
      watch(kit, at(base, 0, high + 0.33, 0.08, turn, -0.2), shots(11)[i], { h: 0.42, band });
    });
    add(11, { phi: clock, r: 7.6, y: 1.3, w: 1.1, h: 0.95, d: 0.9, ring: 0.7, plaque: face(frame, clock, 7.6 - 0.59, 0.6) });
  },
};

const webRoom = {
  phis: [-2.24, -1.6, -0.96, -0.32, 0.32, 0.96, 1.6, 2.24],
  gaps: [],
  lamps: (frame, height) => [
    ...webRoom.phis.map((phi) => spotlight(frame, phi, 6.5, height, 1.05, { cone: 0.5 })),
    ...webRoom.phis.map((phi) => ({ pos: frame.at(phi, 6.3, 0.5), power: 0.5, fall: 0.9, color: "#fff4f0" })),
  ],
  build: ({ kit, frame, add, works, look }) => {
    bench(kit, frame, { r0: 4.75, r1: 5.55, from: -2.5, to: 2.5, top: 0.82, color: tone.dusty, light: "#ffe6f0", plinth: tone.wine });
    webRoom.phis.forEach((phi, i) => {
      const wide = i % 2 === 0;
      const image = works[i].images[0];
      const base = face(frame, phi, 5.2, 0.82);
      const narrow = image.width / image.height < 1.3;
      const w = wide ? (narrow ? 1.25 : 1.5) : 1.3;
      const { h } = (wide || narrow ? monitor : laptop)(kit, base, image, { w, finish: i % 4 < 2 ? metals.silver : metals.rose });
      const foot = new THREE.Vector3().setFromMatrixPosition(base);
      kit.shadow(foot.x, foot.z, w * 1.15, 0.95, 0, 0.826);
      add(i, { phi, r: 5.15, y: 0.82 + h / 2, w: w + 0.1, h: h + 0.1, d: 0.7, ring: 1, plaque: at(face(frame, phi, 4.73, 0.6), 0, 0, 0.16) });
    });
    for (let phi = -2.7; phi <= 2.7; phi += 0.024) {
      const near = webRoom.phis.reduce((least, spot) => Math.min(least, Math.abs(spot - phi)), 9);
      if (near < 0.2) continue;
      const spot = face(frame, phi, 6.66, 1.95);
      kit.add("baked", new THREE.BoxGeometry(0.075, 3.5, 0.07, 1, 7, 1), spot, "#e9a3c4", { ...look.wash, height: 3.9 });
    }
    webRoom.phis.forEach((phi) => {
      panelBehind(kit, frame, 6.58, phi, 0.17, 0.3, 3.6, tone.sorbet, "#ffe6f0");
    });
  },
};

const modelRoom = {
  phis: [-2.05, -1.23, -0.41, 0.41, 1.23, 2.05],
  gaps: [
    [-2.05, tone.mauve],
    [-1.23, tone.plum],
    [-0.41, tone.smoky],
    [0.41, tone.plum],
    [1.23, tone.plum],
    [2.05, tone.mauve],
  ].map(([phi, color]) => ({ phi, half: 0.21, top: 3.7, low: 0.35, depth: 0.45, color })),
  lamps: (frame, height, works) => [
    ...modelRoom.phis.map((phi) => spotlight(frame, phi, 4.7, height, 1.5, { cone: 0.42 })),
    ...modelRoom.phis.map((phi, i) => ({
      pos: frame.at(phi, 6.2, 0.6),
      power: 1,
      fall: 0.55,
      color: modelLights[works[i].slug],
    })),
  ],
  build: ({ kit, frame, add, works }) => {
    modelRoom.phis.forEach((phi, i) => {
      const light = modelLights[works[i].slug];
      const size = works[i].slug === "exhibition-booth" ? 0.74 : 0.58;
      const r = 4.6;
      const top = drum(kit, frame, phi, r, { size, top: 0.86, color: tone.wine, light, cap: metals.night });
      const spot = frame.at(phi, r);
      kit.add("glow", new THREE.TorusGeometry(size - 0.08, 0.007, 6, 72), matrix(spot.x, top + 0.004, spot.z, 0, Math.PI / 2), light);
      const high = halls[3].height + 0.2;
      kit.add("satin", new THREE.CylinderGeometry(0.1, 0.13, 0.3, 28), matrix(spot.x, high, spot.z), metals.night);
      kit.add("glow", new THREE.CircleGeometry(0.105, 28), matrix(spot.x, high - 0.152, spot.z, 0, Math.PI / 2), "#fff6f4");
      add(i, {
        phi,
        r,
        y: top + 0.6,
        w: size * 2.15,
        h: 1.35,
        d: size * 2.15,
        ring: size + 0.22,
        plaque: face(frame, phi, r - size - 0.01, 0.52),
        light,
        top,
        size,
        beam: high - 0.15 - top,
      });
    });
  },
};

modelRoom.gaps.forEach((gap) => (gap.light = "#ffc4dd"));

const rooms = [branding, screensRoom, webRoom, modelRoom];

export const roomLamps = (wing, works) => rooms[wing].lamps(hallFrames[wing], halls[wing].height, works);

export const furnish = (wing, kit, works, add) => {
  const frame = hallFrames[wing];
  const look = roomLooks[wing];
  rooms[wing].build({ kit, frame, add, works, look });
  return rooms[wing];
};

export const roomPlan = (wing) => rooms[wing];
