import * as THREE from "three";
import { loadImage, makeCanvas, toTexture } from "./paint";
import { tone } from "./rooms";
import { hubFrame } from "./plan";
import { smooth } from "./reveal";

const left = [
  { h: 3.2, list: ["city-arcade", "car-game", "umm-kulthum", "netflix-profiles"] },
  { h: 2.8, list: ["jelly-dash", "campusconnect"] },
  { h: 2.4, list: ["mimix", "silverstar-motors", "drone", "little-geniuses-world"] },
  { h: 2, list: ["spotify", "beauty-salon-card-mockup", "robot"] },
  { h: 1.5, list: ["el-gouna-billboard", "macan-restaurant", "book-your-trip"] },
];

const right = [
  { h: 3.2, list: ["tv-home-screen", "egypt-wonders-tours", "game-house", "fruzzy"] },
  { h: 2.8, list: ["ya-batata", "ya-batata:1"] },
  { h: 2.4, list: ["exhibition-booth", "beauty-store", "beauty-salon-business-cards", "leo-game"] },
  { h: 2, list: ["grills-and-casseroles", "glass-perfume", "cib-atm"] },
  { h: 1.5, list: ["el-gouna-cap", "car-welcome-screen", "el-gouna-frame"] },
];

const around = [
  { name: "mimix:6", phi: 1.6, r: 3.7, y: 1.5, h: 1, lean: 0.16 },
  { name: "car-game:4", phi: 1.57, r: 4.7, y: 2.95, h: 1, lean: -0.2 },
  { name: "beauty-salon-business-cards:2", phi: 1.68, r: 4.6, y: 0.33, h: 0.65, lean: 0.25 },
  { name: "little-geniuses-world:2", phi: 1.97, r: 4.9, y: 3.15, h: 1.05, lean: 0.12 },
  { name: "campusconnect:2", phi: 1.98, r: 3.9, y: 1.55, h: 1.75, lean: -0.22 },
  { name: "beauty-store:1", phi: 2.29, r: 3.6, y: 1.25, h: 1.25, lean: 0.18 },
  { name: "el-gouna-frame:2", phi: 2.36, r: 4.7, y: 2.95, h: 1.1, lean: -0.15 },
  { name: "fruzzy:1", phi: 2.68, r: 4.7, y: 0.5, h: 0.75, lean: 0.2 },
  { name: "smartwatch-screens:1", phi: 2.65, r: 3.5, y: 2.42, h: 0.6, lean: -0.1 },
  { name: "fruzzy:3", phi: 2.68, r: 3.9, y: 1.5, h: 1, lean: -0.2 },
  { name: "exhibition-booth:4", phi: 2.95, r: 4.8, y: 3, h: 1.1, lean: 0.1 },
  { name: "egypt-wonders-tours:4", phi: Math.PI, r: 3.8, y: 1.55, h: 1.25, lean: 0 },
  { name: "car-game:2", phi: -1.6, r: 3.7, y: 1.45, h: 1, lean: 0.16 },
  { name: "spotify:1", phi: -1.58, r: 4.7, y: 2.95, h: 1.05, lean: -0.2 },
  { name: "mimix:5", phi: -1.7, r: 4.6, y: 0.33, h: 0.65, lean: 0.25 },
  { name: "jelly-dash:1", phi: -1.96, r: 3.7, y: 1.6, h: 1.65, lean: -0.22 },
  { name: "grills-and-casseroles:1", phi: -2.0, r: 4.9, y: 3.15, h: 1.05, lean: 0.12 },
  { name: "silverstar-motors:1", phi: -2.29, r: 3.8, y: 1.3, h: 1.15, lean: 0.18 },
  { name: "mimix:1", phi: -2.4, r: 4.7, y: 2.95, h: 1.15, lean: -0.15 },
  { name: "game-house:4", phi: -2.68, r: 4.7, y: 0.5, h: 0.75, lean: 0.2 },
  { name: "book-your-trip:5", phi: -2.71, r: 3.75, y: 1.55, h: 1.1, lean: -0.18 },
  { name: "little-geniuses-world:3", phi: -2.84, r: 4.8, y: 3, h: 1.05, lean: 0.1 },
];

const renders = ["drone", "robot", "glass-perfume", "game-house", "exhibition-booth"];

const waves = [
  { begin: 0.7, lift: 0.12 },
  { begin: 0.35, lift: 0.16 },
  { begin: 0, lift: 0 },
  { begin: 1.05, lift: 0.22 },
];

const radius = 3.25;
const low = 0.7;
const eye = 1.6;
const gap = 0.07;
const dots = 400;
const sparse = 320;
const pad = 10;

const arrange = (works) => {
  const panels = [];
  const find = (name) => {
    const [slug, pick] = name.split(":");
    const work = works.find((item) => item.slug === slug);
    const image = work.images[pick ? Number(pick) : renders.includes(slug) ? 1 : 0] || work.images[0];
    return { work, image, tall: image.height / image.width };
  };
  let edge = pad;
  [
    [left, -1],
    [right, 1],
  ].forEach(([columns, side]) => {
    let along = gap / 2;
    columns.forEach(({ h, list }, column) => {
      const items = list.map(find);
      const w = (h - gap * (items.length - 1)) / items.reduce((sum, item) => sum + item.tall, 0);
      let y = low + h;
      let down = pad;
      items.forEach(({ work, image, tall }, row) => {
        const high = w * tall;
        const cell = { x: edge, y: down, w: Math.round(w * dots), h: Math.round(high * dots) };
        panels.push({ src: image.src, wing: work.wing, side, column, row, w, h: high, phi: (side * (along + w / 2)) / radius, y: y - high / 2, cell });
        y -= high + gap;
        down += cell.h + pad;
      });
      along += w + gap;
      edge += Math.round(w * dots) + pad;
    });
  });
  let top = Math.max(...panels.map(({ cell }) => cell.y + cell.h)) + pad;
  let across = pad;
  let deep = 0;
  around
    .map((spot) => ({ ...spot, ...find(spot.name) }))
    .sort((a, b) => b.h - a.h)
    .forEach(({ work, image, tall, ...spot }) => {
      const w = spot.h / tall;
      const cell = { w: Math.round(w * sparse), h: Math.round(spot.h * sparse) };
      if (across + cell.w + pad > edge) {
        top += deep + pad;
        across = pad;
        deep = 0;
      }
      cell.x = across;
      cell.y = top;
      across += cell.w + pad;
      deep = Math.max(deep, cell.h);
      panels.push({ ...spot, src: image.src, wing: work.wing, side: Math.sign(spot.phi), w, cell, ring: true });
    });
  return { panels, width: edge, height: top + deep + pad };
};

export function createGateway({ works, calm, keep, max, upload }) {
  const { panels, width, height } = arrange(works);
  const canvas = makeCanvas(width, height);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = tone.wine;
  ctx.fillRect(0, 0, width, height);
  const texture = keep(toTexture(canvas));

  const geometry = new THREE.BoxGeometry(1, 1, 0.05);
  const { uv, normal } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) if (normal.getZ(i) < 0.5) uv.setXY(i, -1, 0);
  geometry.setAttribute(
    "cell",
    new THREE.InstancedBufferAttribute(
      new Float32Array(panels.flatMap(({ cell }) => [(cell.x + 1) / width, 1 - (cell.y + cell.h - 1) / height, (cell.w - 2) / width, (cell.h - 2) / height])),
      4,
    ),
  );
  const material = keep(new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = `attribute vec4 cell;\n${shader.vertexShader.replace(
      "#include <uv_vertex>",
      `#include <uv_vertex>\nvMapUv = uv.x < 0.0 ? vec2(${(2 / width).toFixed(6)}) : cell.xy + uv * cell.zw;`,
    )}`;
  };
  const mesh = new THREE.InstancedMesh(geometry, material, panels.length);
  mesh.frustumCulled = false;

  const lead = calm ? 1.9 : 5.6;
  const open = calm ? 2 : 5.75;
  const length = calm ? 3 : 8.8;
  const place = new THREE.Matrix4();
  const turn = new THREE.Quaternion();
  const pose = new THREE.Euler(0, 0, 0, "YXZ");
  const size = new THREE.Vector3();
  const shade = new THREE.Color();

  const put = (i, { angle, r, y, lean, tip, scale, light }) => {
    const { w, h } = panels[i];
    turn.setFromEuler(pose.set(tip, lean - angle, 0));
    size.set(w, h, 1).multiplyScalar(light < 0.004 ? 0 : scale);
    place.compose(hubFrame.at(angle, r, y), turn, size);
    mesh.setMatrixAt(i, place);
    mesh.setColorAt(i, shade.setScalar(light));
  };

  const dusk = (t) => 0.2 * smooth((t + 0.35) / 0.7);

  const gate = ({ wing, side, column, row, phi, y }, t, fit) => {
    const { begin, lift } = waves[wing];
    const lit = smooth((t - begin - column * 0.08) / 0.9);
    const near = calm ? 1 : smooth((t - 2.3 - (4 - column) * 0.24 - row * 0.07) / 1.6);
    const away = calm ? 0 : smooth((t - open - (4 - column) * 0.05) / 2.8);
    const loose = (1 - near) * Math.sin(column * 2.4 + row * 3.7 + side);
    const angle = phi * fit * (0.94 + 0.06 * near) + loose * 0.09 + side * away * 1.4;
    const forward = calm ? 0 : 0.3 * smooth((t - open + 0.55) / 0.95) + 0.15 * Math.sin(away * Math.PI);
    const close = (fit * (radius - lift * near - forward)) / radius;
    const float = calm ? 0 : Math.sin(t * 0.9 + column + row * 1.7) * 0.012;
    const past = calm ? smooth((t - open) / 0.9) : smooth((away - 0.45) / 0.45);
    return {
      angle,
      r: radius - lift - forward + (1 - near) * (1.15 + lift) + loose * 0.75,
      y: eye + (y - eye) * close + float + loose * 0.22 + away * (row % 2 ? -0.12 : 0.12),
      lean: side * ((1 - near) * 0.4 - away * 0.55),
      tip: 0,
      scale: (0.82 + 0.18 * near) * close,
      light: (calm ? lit : dusk(t) + 0.65 * lit * (1 - near) + 0.8 * near) * (1 - past),
    };
  };

  const ring = ({ side, phi, r, y, lean }, t) => {
    const back = (Math.abs(phi) - 1.57) / (Math.PI - 1.57);
    const near = calm ? 1 : smooth((t - 0.1 - back * 1.2) / 1.5);
    const home = calm ? 0 : smooth((t - 2.5 - (1 - back) * 0.9) / 2);
    const away = calm ? 0 : smooth((t - open + 0.3) / 2.3);
    const past = smooth(calm ? (t - open) / 0.9 : (t - open - 0.5 + back * 0.5) / 1.9);
    const float = calm ? 0 : Math.sin(t * 0.8 + phi * 5) * 0.02;
    return {
      angle: phi + side * ((1 - near) * 0.18 * (1 - back) - home * 0.08 * (1 - back) + away * 0.6 * (1 - back)),
      r: r + (1 - near) * 0.8,
      y: y + float - (1 - near) * 0.3,
      lean: side * lean * (1 - home * 0.6) + side * (1 - near) * 0.5,
      tip: Math.atan2(y - eye, r) * 0.7,
      scale: 0.86 + 0.14 * near,
      light: (calm ? smooth(t / 0.9) : dusk(t) + 0.8 * near) * (1 - home * 0.4) * (1 - past),
    };
  };

  const stage = (t, fit = 1) => {
    if (t >= length) {
      if (mesh.visible) texture.dispose();
      mesh.visible = false;
      return;
    }
    mesh.visible = true;
    panels.forEach((panel, i) => put(i, panel.ring ? ring(panel, t) : gate(panel, t, fit)));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
  };

  const load = async () => {
    await Promise.all(
      panels.map(async ({ src, cell }) => {
        const image = await loadImage(src, max);
        if (image) ctx.drawImage(image, cell.x, cell.y, cell.w, cell.h);
      }),
    );
    texture.needsUpdate = true;
    upload(texture);
  };

  stage(0);
  stage(length);
  return { mesh, lead, stage, load };
}
