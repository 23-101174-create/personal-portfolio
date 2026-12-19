import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const metal = new Set(["#c9c5c0", "#c9a79c", "#b5a898", "#3c3838", "#d9a3b7"]);

export const matrix = (x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, "YXZ")),
    new THREE.Vector3(s, s, s),
  );

const wanted = ["position", "normal", "uv"];

export const prepare = (geometry, place) => {
  const result = geometry.index ? geometry.toNonIndexed() : geometry.clone();
  Object.keys(result.attributes).forEach((name) => {
    if (!wanted.includes(name)) result.deleteAttribute(name);
  });
  result.clearGroups();
  if (place) result.applyMatrix4(place);
  geometry.dispose();
  return result;
};

const smooth = (from, to, x) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

export function createKit({ ambient = "#8a7279", level = 0.6, lights = [] } = {}) {
  const buckets = { baked: [], floor: [], satin: [], metal: [], gloss: [], glow: [], shadow: [] };
  const screens = [];
  const marks = [];
  const base = new THREE.Color();
  const air = new THREE.Color(ambient).multiplyScalar(level);
  const lamps = lights.map((light) => ({
    ...light,
    tint: new THREE.Color(light.color || "#fff9f5").multiplyScalar(light.power),
    way: light.aim ? light.aim.clone().sub(light.pos).normalize() : new THREE.Vector3(0, -1, 0),
  }));

  const under = (x, z) => {
    let dark = 0;
    marks.forEach((mark) => {
      const gap = Math.hypot(x - mark.x, z - mark.z);
      dark = Math.max(dark, 1 - smooth(mark.r * 0.75, mark.r + 0.75, gap));
    });
    return 1 - dark * 0.72;
  };

  const shade = (geometry, hex, wash, ground) => {
    base.set(hex);
    const { position, normal } = geometry.attributes;
    const values = new Float32Array(position.count * 3);
    const p = new THREE.Vector3();
    const n = new THREE.Vector3();
    const toward = new THREE.Vector3();
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i);
      n.fromBufferAttribute(normal, i);
      const sky = 0.78 + n.y * 0.22;
      let r = air.r * sky;
      let g = air.g * sky;
      let b = air.b * sky;
      lamps.forEach((lamp) => {
        toward.copy(lamp.pos).sub(p);
        const gap = toward.length() || 0.001;
        toward.divideScalar(gap);
        const facing = n.dot(toward);
        if (facing <= 0) return;
        let k = facing / (1 + gap * gap * (lamp.fall || 0.09));
        if (lamp.cone) k *= smooth(Math.cos(lamp.cone), Math.cos(lamp.cone * 0.45), -toward.dot(lamp.way));
        r += lamp.tint.r * k;
        g += lamp.tint.g * k;
        b += lamp.tint.b * k;
      });
      if (wash) {
        const k = wash.top * Math.exp(-Math.max(0, wash.height - p.y) * 1.15) + wash.low * Math.exp(-p.y * 2.1);
        r += k;
        g += k * 0.95;
        b += k * 0.92;
      }
      if (ground) {
        const k = under(p.x, p.z);
        r *= k;
        g *= k;
        b *= k;
      }
      values[i * 3] = Math.min(1, base.r * r);
      values[i * 3 + 1] = Math.min(1, base.g * g);
      values[i * 3 + 2] = Math.min(1, base.b * b);
    }
    geometry.setAttribute("color", new THREE.BufferAttribute(values, 3));
  };

  const add = (bucket, geometry, place, hex = "#ffffff", wash = null) => {
    const ready = prepare(geometry, place);
    const name = bucket === "satin" && metal.has(hex) ? "metal" : bucket;
    if (name === "baked" || name === "floor") shade(ready, hex, wash, name === "floor");
    else {
      base.set(hex);
      const { count } = ready.attributes.position;
      const values = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) base.toArray(values, i * 3);
      ready.setAttribute("color", new THREE.BufferAttribute(values, 3));
    }
    buckets[name].push(ready);
  };

  const build = (materials) => {
    const group = new THREE.Group();
    const parts = {};
    Object.entries(buckets).forEach(([name, list]) => {
      if (!list.length) return;
      const mesh = new THREE.Mesh(mergeGeometries(list), materials[name]);
      list.forEach((item) => item.dispose());
      if (name === "shadow") mesh.renderOrder = 2;
      parts[name] = mesh;
      group.add(mesh);
    });
    if (parts.glow) {
      const mirror = new THREE.Mesh(parts.glow.geometry, materials.mirror);
      mirror.scale.y = -1;
      mirror.visible = false;
      parts.mirror = mirror;
      group.add(mirror);
    }
    return { group, parts, screens };
  };

  const shadow = (x, z, w, d = w, turn = 0, y = 0.012) =>
    add("shadow", new THREE.PlaneGeometry(w, d), matrix(x, y, z, turn, -Math.PI / 2), "#ffffff");

  const mark = (x, z, r) => marks.push({ x, z, r });

  return { add, build, shadow, mark, screens };
}

const grid = (cols, rows, point) => {
  const positions = [];
  const normals = [];
  const uvs = [];
  const index = [];
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      const { p, n, uv } = point(i / cols, j / rows);
      positions.push(p.x, p.y, p.z);
      normals.push(n.x, n.y, n.z);
      uvs.push(uv[0], uv[1]);
      if (i < cols && j < rows) {
        const a = j * (cols + 1) + i;
        index.push(a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  return geometry;
};

export const arcWall = (frame, r, from, to, y0, y1, out = false) => {
  const length = (to - from) * r;
  return grid(Math.max(2, Math.ceil(length / 0.3)), Math.max(1, Math.ceil((y1 - y0) / 0.28)), (s, t) => {
    const phi = from + (to - from) * s;
    const p = frame.at(phi, r, y0 + (y1 - y0) * t);
    const n = frame.at(phi, 1).sub(frame.at(phi, 0));
    if (!out) n.negate();
    return { p, n, uv: [(phi * r) / 2, p.y / 2] };
  });
};

export const sector = (frame, r0, r1, from, to, y, up = 1) =>
  grid(
    Math.max(2, Math.ceil(((to - from) * r1) / 0.32), Math.ceil((to - from) * 20)),
    Math.max(1, Math.ceil((r1 - r0) / 0.3)),
    (s, t) => {
      const p = frame.at(from + (to - from) * s, r0 + (r1 - r0) * t, y);
      return { p, n: { x: 0, y: up, z: 0 }, uv: [p.x / 2, p.z / 2] };
    },
  );

export const cheek = (frame, phi, r0, r1, y0, y1, side) =>
  grid(2, Math.max(2, Math.ceil((y1 - y0) / 0.4)), (s, t) => {
    const p = frame.at(phi, r0 + (r1 - r0) * s, y0 + (y1 - y0) * t);
    const n = frame.at(phi + (side * Math.PI) / 2, 1).sub(frame.at(phi, 0));
    return { p, n, uv: [s / 2, p.y / 2] };
  });

export const strip = (frame, r, from, to, y, size = 0.03) =>
  grid(Math.max(3, Math.ceil(((to - from) * r) / 0.25)), 4, (s, t) => {
    const phi = from + (to - from) * s;
    const a = t * Math.PI * 2;
    const p = frame.at(phi, r + Math.cos(a) * size, y + Math.sin(a) * size);
    return { p, n: { x: 0, y: 1, z: 0 }, uv: [0, 0] };
  });

export const ringStrip = (frame, r, y, size = 0.03) => strip(frame, r, 0, Math.PI * 2, y, size);
