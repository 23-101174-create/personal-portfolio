import * as THREE from "three";
import { colors } from "./paint";
import { tone } from "./rooms";
import { laneFrames } from "./plan";
import { smooth, still } from "./reveal";

const corner = (h, t, cut, steps) => {
  const list = [];
  for (let i = 0; i <= steps; i++) list.push(cut(i / steps));
  const left = list.map(([x, y]) => [-h + x, t - y]);
  const right = [...left].reverse().map(([x, y]) => [-x, y]);
  return [[-h, 0], ...left, ...right, [h, 0]].filter(([x, y], i, all) => !i || Math.hypot(x - all[i - 1][0], y - all[i - 1][1]) > 0.001);
};

const kinds = [
  (h, t) => corner(h, t, (k) => [h * (1 - Math.cos((k * Math.PI) / 2)), h * 0.92 * (1 - Math.sin((k * Math.PI) / 2))], 24),
  (h, t) => corner(h, t, (k) => [0.62 * (1 - Math.cos((k * Math.PI) / 2)), 0.62 * (1 - Math.sin((k * Math.PI) / 2))], 12),
  (h, t) => corner(h, t, (k) => [[0, 0.93], [0.31, 0.93], [0.31, 0.62], [0.62, 0.62], [0.62, 0.31], [0.93, 0.31], [0.93, 0]][Math.round(k * 6)], 6),
  (h, t) => corner(h, t, (k) => [k * 1.05, (1 - k) * 1.05], 1),
];

const skins = [
  [colors.cream, colors.milkshake, "#9a2c4a"],
  [colors.milkshake, tone.wine, "#d886ab"],
  [tone.wine, colors.sorbet, colors.milkshake],
  [colors.milkshake, "#9a2c4a", tone.wine],
];

const layers = [
  { open: 1.62, top: 3.42, z: -0.05, deep: 0.33 },
  { open: 1.84, top: 3.64, z: 0.28, deep: 0.25 },
  { open: 2.08, top: 3.88, z: 0.53, deep: 0.25 },
];
const outer = { open: 2.42, top: 4.24 };

const vectors = (list) => list.map(([x, y]) => new THREE.Vector2(x, y));

const arch = (kind, inner) => new THREE.Shape(vectors([...kinds[kind](outer.open, outer.top), ...kinds[kind](inner.open, inner.top).reverse()]));

const edge = (kind, { open, top }) => {
  const thin = 0.022;
  return new THREE.Shape(vectors([...kinds[kind](open + thin, top + thin), ...kinds[kind](open, top).reverse()]));
};

export function createPortals({ keep, title, names, calm }) {
  const group = new THREE.Group();
  const moving = [];
  const bodies = [];
  const lines = [];
  const glow = keep(new THREE.MeshBasicMaterial({ color: "#ffd3e4", toneMapped: false }));
  laneFrames.forEach((frame, wing) => {
    const holder = new THREE.Group();
    const base = frame.move(7.22, 0);
    holder.position.copy(base);
    holder.rotation.y = -frame.angle;
    group.add(holder);
    layers.forEach((layer, i) => {
      const slice = new THREE.Group();
      const geometry = new THREE.ExtrudeGeometry(arch(wing, layer), {
        depth: layer.deep - 0.03,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.015,
        bevelOffset: -0.015,
        bevelSegments: 2,
      });
      const body = new THREE.Mesh(geometry, keep(new THREE.MeshStandardMaterial({ color: skins[wing][i], roughness: 0.6, metalness: 0 })));
      const line = new THREE.Mesh(new THREE.ExtrudeGeometry(edge(wing, layer), { depth: 0.012, bevelEnabled: false }), glow);
      line.position.z = layer.deep - 0.012;
      slice.add(body, line);
      bodies.push(body);
      lines.push(line);
      holder.add(slice);
      moving.push({ slice, z: layer.z, wing, i });
    });
    const sign = title(names[wing]);
    sign.position.set(0, 4.66, 0.5);
    holder.add(sign);
    moving.push({ slice: sign, z: 0.5, wing, i: 3 });
  });

  let done = null;
  const stage = (t, length) => {
    const over = calm || t >= length;
    if (done) done.visible = over;
    moving.forEach(({ slice, z, wing, i }) => {
      const near = wing === 0 || wing === 3 ? 0 : 0.7;
      const k = over ? 1 : smooth((t - 7.5 - near - i * 0.32) / 1.9);
      slice.position.z = z - (1 - k) * 1.15;
      if (i < 3) slice.visible = !(over && done);
    });
  };

  stage(1, 0);
  done = new THREE.Group();
  done.add(
    still(bodies, keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0 }))),
    still(lines, keep(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }))),
  );
  group.add(done);

  return { group, stage };
}
