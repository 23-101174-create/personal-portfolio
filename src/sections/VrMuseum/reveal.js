import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import logo from "../../data/logo";
import { colors } from "./paint";
import { tone } from "./rooms";
import { hubFrame } from "./plan";

const clamp = (x) => Math.min(1, Math.max(0, x));
export const smooth = (x) => {
  const t = clamp(x);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

const points = (path) => {
  const list = path.match(/-?[\d.]+/g).map(Number);
  const spots = [];
  for (let i = 0; i < list.length; i += 2) spots.push([list[i], list[i + 1]]);
  return spots;
};

const outlines = logo.parts.map((part) => part.split("M").filter(Boolean).map(points));

const boundsOf = (spots) => {
  const xs = spots.map((spot) => spot[0]);
  const ys = spots.map((spot) => spot[1]);
  const box = { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
  return { ...box, x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2 };
};

const trace = (spots, center, scale, Kind = THREE.Shape) =>
  new Kind(spots.map(([x, y]) => new THREE.Vector2((x - center.x) * scale, (center.y - y) * scale)));

const extrude = (shape, depth, bevel) => {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 2,
    curveSegments: 4,
  });
  return geometry.translate(0, 0, bevel);
};

export const starGeometry = (size, depth, bevel = 0.012) => {
  const [spots] = outlines[5];
  const box = boundsOf(spots);
  return extrude(trace(spots, box, size / (box.right - box.left)), depth, bevel);
};

const word = { width: 5.1, radius: 6.72, bottom: 1.2 };
const starred = [1, 3, 4];

const skins = [
  { color: tone.wine, depth: 0.2, z: -0.4, drop: 0.075 },
  { color: colors.cream, depth: 0.12, z: -0.16, drop: 0.038 },
  { color: colors.milkshake, depth: 0.24, z: 0, drop: 0 },
];

const scattered = [
  [-1.25, 3.6, 3.9],
  [-0.5, 4.6, 0.75],
  [0.12, 3.5, 3.7],
  [0.62, 4.7, 0.9],
  [1.3, 3.7, 3.4],
];

const dimmed = (material, light) => {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.light = light;
    shader.fragmentShader = `uniform float light;\n${shader.fragmentShader.replace(
      "#include <dithering_fragment>",
      "gl_FragColor.rgb *= light;\n#include <dithering_fragment>",
    )}`;
  };
  return material;
};

export const still = (meshes, material) => {
  const list = meshes.map((mesh) => {
    const geometry = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    mesh.updateWorldMatrix(true, false);
    geometry.applyMatrix4(mesh.matrixWorld);
    const { r, g, b } = mesh.material.color;
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: geometry.attributes.position.count }, () => [r, g, b]).flat(), 3));
    return geometry;
  });
  return new THREE.Mesh(mergeGeometries(list), material);
};

export function createReveal({ calm, keep }) {
  const length = calm ? 6 : 12;
  const group = new THREE.Group();
  const reach = { value: 40 };
  const full = boundsOf(outlines.slice(0, 5).flat(2));
  const scale = word.width / (full.right - full.left);
  const half = ((full.bottom - full.top) * scale) / 2;

  const pieces = [];
  const lights = [];
  outlines.slice(0, 5).forEach(([outer, ...holes], i) => {
    const box = boundsOf(outer);
    const center = { x: box.x, y: full.y };
    const phi = ((box.x - full.x) * scale) / word.radius;
    const spot = hubFrame.at(phi, word.radius, word.bottom + half);
    const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -phi);
    const light = { value: 1 };
    lights.push(light);

    const shape = trace(outer, center, scale);
    shape.holes = holes.map((hole) => trace(hole, center, scale, THREE.Path));
    const [side, far, high] = scattered[i];

    const add = (geometry, material, z, drop, order) => {
      const mesh = new THREE.Mesh(geometry, material);
      const home = spot.clone().add(new THREE.Vector3(drop, -drop, z).applyQuaternion(turn));
      const spread = side + (order - 1) * (i % 2 ? -0.34 : 0.3);
      const from = hubFrame.at(spread, far + (order % 2) * 0.8, high + (1 - order) * 0.45);
      const tilt = new THREE.Quaternion().setFromEuler(
        new THREE.Euler((order - 1) * 0.3, -spread + (i % 2 ? 1 : -1) * (0.7 + order * 0.35), (i - 2) * 0.16 + (order - 1) * 0.35),
      );
      group.add(mesh);
      pieces.push({ mesh, home, turn, from, tilt, i, order, bend: hubFrame.at(spread * 0.6, far + 1, high * 0.5 + 1.4) });
    };

    skins.forEach(({ color, depth, z, drop }, order) => {
      const material = dimmed(keep(new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0 })), light);
      add(extrude(shape, depth, order === 2 ? 0.022 : 0.012), material, z, drop, order);
    });

    if (!starred.includes(i)) return;
    const plate = new THREE.ShapeGeometry(trace(holes[0], center, scale));
    add(plate, keep(new THREE.MeshBasicMaterial({ color: "#fff6e2", toneMapped: false })), -0.012, 0, 3);
  });

  const spin = new THREE.Quaternion();
  const drift = new THREE.Vector3();
  const curve = new THREE.QuadraticBezierCurve3();

  let done = null;
  const stage = (t) => {
    const over = t >= length;
    if (done) done.visible = over;
    reach.value = over ? 40 : 34 * Math.pow(clamp((t - (calm ? 1.6 : 6.3)) / (calm ? 3.6 : 4.6)), 1.6);
    lights.forEach((light, i) => {
      if (over) {
        light.value = 1;
        return;
      }
      const begin = calm ? 0.2 : 0.25 + i * 0.14;
      const lock = calm ? 1.2 + i * 0.2 : 4.7 + i * 0.42;
      light.value = 0.52 * smooth((t - begin) / 1.2) + 0.48 * smooth((t - lock) / 1.2);
    });
    pieces.forEach(({ mesh, home, turn, from, tilt, i, order, bend }) => {
      const k = over || calm ? 1 : smooth((t - 2.5 - i * 0.42 - order * 0.14) / 2.3);
      const star = order === 3;
      if (k >= 1) {
        mesh.position.copy(home);
        mesh.quaternion.copy(turn);
      } else {
        const sway = t * 0.35 + i * 1.7 + order;
        drift.set(Math.sin(sway) * 0.09, Math.cos(sway * 0.8) * 0.07, 0).add(from);
        curve.v0.copy(drift);
        curve.v1.copy(bend);
        curve.v2.copy(home);
        curve.getPoint(k, mesh.position);
        spin.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, Math.sin(t * 0.3 + order) * 0.12).multiply(tilt);
        mesh.quaternion.copy(spin).slerp(turn, k);
      }
      const show = star ? smooth((t - (calm ? 1.6 : 0.2 + i * 0.2)) / 1.1) : 1;
      mesh.scale.setScalar(over ? 1 : Math.max(0.001, show));
      mesh.visible = !(over && done) && (star ? show > 0.002 : lights[i].value > 0.002);
    });
  };

  stage(length);
  done = new THREE.Group();
  const letters = pieces.filter((piece) => piece.order < 3).map((piece) => piece.mesh);
  const stars = pieces.filter((piece) => piece.order === 3).map((piece) => piece.mesh);
  done.add(
    still(letters, keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0 }))),
    still(stars, keep(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }))),
  );
  group.add(done);
  stage(length);
  return { group, length, stage, reach };
}
