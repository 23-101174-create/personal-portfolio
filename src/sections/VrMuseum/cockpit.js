import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { createKit, matrix, prepare } from "./bake";
import { at, metals, slab } from "./devices";
import { colors, display, glowTexture, studioTexture } from "./paint";
import { createScreen } from "./screen";

const pink = "#ff9cc6";
export const startLength = 5.4;
const leather = { seat: "#4a1524", dark: "#26131a", deep: "#170c10", thread: "#c4607f" };
const spots = { driver: -0.48, console: 0.03, wheel: [-0.48, 0.735, -0.1, 0, -0.36] };

const surface = (cols, rows, point) => {
  const positions = [];
  const normals = [];
  const uvs = [];
  const index = [];
  const step = 0.0005;
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      const s = i / cols;
      const t = j / rows;
      const near = THREE.MathUtils.clamp(s, 0.01, 0.99);
      const across = point(near + step, t).sub(point(near - step, t));
      const along = point(near, t + step).sub(point(near, t - step));
      positions.push(...point(s, t));
      normals.push(...along.cross(across).normalize());
      uvs.push(s, t);
      if (i < cols && j < rows) {
        const a = j * (cols + 1) + i;
        const b = a + cols + 1;
        index.push(a, b, a + 1, a + 1, b, b + 1);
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

const smooth = THREE.MathUtils.smoothstep;

const along = (keys, t) => {
  let i = 1;
  while (i < keys.length - 1 && t > keys[i][0]) i++;
  const [t0, a] = keys[i - 1];
  const [t1, b] = keys[i];
  return a + (b - a) * smooth(t, t0, t1);
};

const oval = (angle, power) => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const k = (Math.abs(c) ** power + Math.abs(s) ** power) ** (-1 / power);
  return [c * k, s * k];
};

const tube = (point, size, from = 0, to = 1, steps = 60) =>
  new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(Array.from({ length: 31 }, (_, i) => point(from + ((to - from) * i) / 30))),
    steps,
    size,
    6,
  );

const stitches = (kit, point, count, from = 0, to = 1) => {
  for (let i = 0; i < count; i++) {
    const t = from + ((to - from) * i) / count;
    const a = point(t);
    const b = point(t + ((to - from) / count) * 0.55);
    kit.add("satin", new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 1, 0.0016, 4), null, leather.thread);
  }
};

const shellHeight = (angle) => {
  const turn = THREE.MathUtils.euclideanModulo(THREE.MathUtils.radToDeg(angle) - 20, 360) + 20;
  return along(
    [
      [20, 0.9],
      [150, 0.9],
      [200, 0.8],
      [231, 0.78],
      [259, 0.14],
      [286, 0.14],
      [380, 0.9],
    ],
    turn,
  );
};
const ringSpot = (angle, inset, y) => {
  const [c, s] = oval(angle, 3.3);
  return new THREE.Vector3(c * (1.03 - inset), y, 0.08 - s * (0.87 - inset));
};
const frontEdge = (x) => 0.08 - 0.77 * Math.max(0, 1 - (Math.abs(x) / 0.97) ** 3.3) ** (1 / 3.3);

const shell = (kit, paint) => {
  const turn = Math.PI * 2;
  paint.push(
    surface(150, 14, (s, t) => {
      const h = shellHeight(s * turn);
      const tuck = 0.045 * (1 - t) ** 2 - 0.035 * Math.sin(Math.PI * t ** 1.3);
      return ringSpot(s * turn, tuck, 0.05 + (h - 0.05) * t);
    }),
  );
  const lip = (s, t) => {
    const h = shellHeight(s * turn);
    return ringSpot(s * turn, 0.045 * (1 - Math.cos(Math.PI * t)), h + 0.03 * Math.sin(Math.PI * t));
  };
  kit.add("satin", surface(150, 5, (s, t) => lip(s, t * 0.42)), null, metals.rose);
  kit.add("satin", surface(150, 6, (s, t) => lip(s, 0.42 + t * 0.58)), null, leather.dark);
  kit.add(
    "satin",
    surface(110, 8, (s, t) => ringSpot(s * turn, 0.09 + 0.035 * t, shellHeight(s * turn) * (1 - t) + 0.05 * t)),
    null,
    leather.deep,
  );
  kit.add("satin", surface(80, 2, (s, t) => ringSpot(s * turn, 0.05 + 0.8 * t, 0.066)), null, "#120a0c");
  kit.add("gloss", surface(110, 3, (s, t) => ringSpot(s * turn, 0.02 + 0.02 * t, 0.055 * t)), null, "#0d090b");
};

const outline = [
  [-0.72, 0.8],
  [-0.5, 0.835],
  [-0.32, 0.825],
  [-0.262, 0.79],
  [-0.272, 0.758],
  [-0.292, 0.735],
  [-0.268, 0.708],
  [-0.262, 0.66],
  [-0.3, 0.57],
  [-0.45, 0.5],
  [-0.72, 0.52],
];
const profile = new THREE.CatmullRomCurve3(
  outline.map(([z, y]) => new THREE.Vector3(0, y, z)),
  true,
);
const recess = 5;

const dash = (s, row, out = 0) => {
  const x = (s * 2 - 1) * 0.94;
  const spot = profile.getPoint((((row / outline.length) % 1) + 1) % 1);
  return new THREE.Vector3(x, spot.y + (spot.y > 0.75 ? out : 0), Math.max(spot.z + 0.14 * Math.abs(x) ** 2.6, frontEdge(x)) + out);
};
const band = (from, to, rows, out = 0, edge = 0) =>
  surface(70, rows, (s, t) => dash(edge + (1 - edge * 2) * s, from + (to - from) * t, out));
const line = (row, size) => tube((t) => dash(t, row, 0.003), size, 0.03, 0.97, 80);

const picture = { h: 0.425, gap: 0.012, edge: 0.024, bend: 2.2 };
const widths = (image) => [(picture.h * 1120) / 664, (picture.h * image.width) / image.height];
const glass = (u, v, out = 0) => {
  const turn = u / picture.bend;
  return new THREE.Vector3(
    picture.bend * Math.sin(turn) - Math.sin(turn) * out,
    1.075 + v,
    -0.6 + picture.bend * (1 - Math.cos(turn)) - v * 0.12 + Math.cos(turn) * out,
  );
};
const rounded = (wide, tall, round) => (u) => {
  const over = Math.max(0, Math.abs(u) - (wide / 2 - round));
  return tall / 2 - round + Math.sqrt(Math.max(0, round * round - over * over));
};
const spread = (s, wide) => (-Math.cos(s * Math.PI) * wide) / 2;

const sheet = (wide, tall) => {
  const half = rounded(wide, tall, 0.05);
  const geometry = surface(72, 8, (s, t) => {
    const u = spread(s, wide);
    return glass(u, (t * 2 - 1) * half(u), 0.0175);
  });
  const { uv } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) {
    const u = spread(uv.getX(i), wide);
    uv.setXY(i, u / wide + 0.5, ((uv.getY(i) * 2 - 1) * half(u)) / tall + 0.5);
  }
  return geometry;
};

const panorama = (kit, wide) => {
  const half = rounded(wide, picture.h + picture.edge * 2, 0.055);
  const body = (grow, depth, middle) =>
    surface(64, 28, (s, t) => {
      const u = spread(s, wide);
      const [v, out] = oval(t * Math.PI * 2, 7);
      return glass(u * (1 + grow / wide), v * (half(u) + grow / 2), middle + out * depth);
    });
  kit.add("satin", body(0.012, 0.016, -0.012), null, metals.rose);
  kit.add("gloss", body(0, 0.02, -0.004), null, "#070506");
  kit.add("satin", body(-0.05, 0.035, -0.04), null, leather.deep);

  const left = -wide / 2;
  const path = new THREE.CatmullRomCurve3(
    [
      [left - 0.012, -0.29],
      [left - 0.02, -0.1],
      [left - 0.016, 0.12],
      [left + 0.02, 0.228],
      [left + 0.11, 0.264],
      [left + 0.4, 0.274],
      [left + 0.75, 0.268],
      [left + 1.02, 0.252],
      [left + 1.2, 0.235],
    ].map(([u, v]) => new THREE.Vector3(u, v, 0)),
  );
  const hood = (s, turn, grow = 0) => {
    const spot = path.getPoint(s);
    const way = path.getTangent(s);
    const thin = 1 - 0.8 * smooth(s, 0.72, 1);
    const [a, b] = oval(turn, 3.4);
    const off = b * (0.021 * thin + grow);
    return glass(spot.x - way.y * off, spot.y + way.x * off, -0.005 + a * (0.085 * thin + grow));
  };
  kit.add("satin", surface(64, 22, (s, t) => hood(s, t * Math.PI * 2)), null, leather.dark);
  stitches(kit, (t) => hood(t, Math.PI * 0.2, 0.001), 60, 0.12, 0.86);
};

const middleTop = (z) =>
  along(
    [
      [-0.45, 0.7],
      [-0.26, 0.66],
      [0.06, 0.5],
      [0.6, 0.495],
    ],
    z,
  );
const slope = 0.47;
const deck = [spots.console, 0.598, -0.1, 0, -Math.PI / 2 + slope];

const middle = (kit) => {
  const x = spots.console;
  const body = surface(44, 30, (s, t) => {
    const z = -0.45 + 1.03 * s;
    const end = Math.max(0, 1 - (Math.max(0, z - 0.44) / 0.14) ** 3) ** (1 / 3);
    const [c, k] = oval(Math.PI * (1 - t), 7);
    return new THREE.Vector3(x + c * 0.135 * (0.75 + 0.25 * end), 0.06 + (middleTop(z) - 0.06) * k * end, z);
  });
  kit.add("satin", body, null, leather.deep);
  const top = matrix(...deck);
  kit.add("gloss", slab(0.2, 0.33, 0.014, 0.03), top, "#0d090b");
  [-1, 1].forEach((side) => kit.add("satin", slab(0.02, 0.35, 0.024, 0.009), at(top, side * 0.113, 0, 0.002), metals.rose));
  [-1, 1].forEach((side) => kit.add("satin", slab(0.05, 0.022, 0.012, 0.006), at(top, side * 0.032, -0.118, 0.01), metals.night));
  kit.add("satin", slab(0.13, 0.05, 0.01, 0.012), at(top, 0, 0.115, 0.005), metals.night);
  kit.add("satin", new THREE.CylinderGeometry(0.052, 0.056, 0.022, 48), at(top, 0, 0, 0.014, 0, Math.PI / 2), metals.silver);
  kit.add("gloss", new THREE.CylinderGeometry(0.045, 0.045, 0.024, 48), at(top, 0, 0, 0.014, 0, Math.PI / 2), "#0d090b");

  const pad = matrix(x, 0.515, 0.3, 0, -Math.PI / 2);
  kit.add("satin", slab(0.25, 0.4, 0.06, 0.05, 0.024), pad, leather.seat);
  [-1, 1].forEach((side) =>
    stitches(kit, (t) => new THREE.Vector3(x + side * 0.088, 0.546, 0.14 + 0.32 * t), 18),
  );
};

const backKeys = {
  wide: [
    [0, 0.2],
    [0.24, 0.225],
    [0.56, 0.262],
    [0.7, 0.235],
    [0.79, 0.142],
    [0.9, 0.138],
    [1, 0.115],
  ],
  deep: [
    [0, 0.06],
    [0.5, 0.055],
    [0.75, 0.042],
    [0.9, 0.05],
    [1, 0.035],
  ],
  hug: [
    [0, 0.1],
    [0.3, 0.085],
    [0.55, 0.1],
    [0.76, 0.012],
    [1, 0.016],
  ],
};
const seatBack = (turn, t, grow = 0) => {
  const end = Math.max(0, 1 - Math.max(0, (t - 0.93) / 0.07) ** 2.4) ** (1 / 2.4);
  const [c, s] = oval(turn, 2.6);
  const w = (along(backKeys.wide, t) + grow) * (0.3 + 0.7 * end);
  const d = (along(backKeys.deep, t) + grow) * end;
  return new THREE.Vector3(
    spots.driver + c * w,
    0.3 + 0.9 * t,
    0.5 + 0.17 * t - s * d - along(backKeys.hug, t) * Math.abs(c) ** 2.6,
  );
};
const cushion = (turn, t, grow = 0) => {
  const end = Math.max(0, 1 - Math.max(0, (t - 0.8) / 0.2) ** 2.6) ** (1 / 2.6);
  const [c, s] = oval(turn, 3);
  return new THREE.Vector3(
    spots.driver + c * (0.245 + grow) * (0.86 + 0.14 * end),
    0.325 + 0.02 * t + s * (0.08 + grow) * end + 0.05 * Math.abs(c) ** 4 * end * (1 - 0.4 * t),
    0.53 - 0.55 * t,
  );
};

const chair = (kit) => {
  const { PI } = Math;
  kit.add("satin", surface(56, 56, (s, t) => seatBack(s * PI * 2, t)), null, leather.seat);
  kit.add("satin", surface(48, 36, (s, t) => cushion(s * PI * 2, t)), null, leather.seat);
  kit.add("satin", surface(20, 30, (s, t) => seatBack(PI * (0.29 + 0.42 * s), 0.12 + 0.56 * t, 0.003)), null, leather.dark);
  kit.add("satin", surface(20, 24, (s, t) => cushion(PI * (0.25 + 0.5 * s), 0.12 + 0.66 * t, 0.003)), null, leather.dark);
  kit.add("satin", surface(20, 30, (s, t) => seatBack(PI * (1.27 + 0.46 * s), 0.08 + 0.6 * t, 0.004)), null, leather.dark);
  [0.29, 0.71, 1.27, 1.73].forEach((turn) => stitches(kit, (t) => seatBack(PI * turn, t, 0.005), 34, 0.12, 0.68));
  [0.25, 0.75].forEach((turn) => stitches(kit, (t) => cushion(PI * turn, t, 0.005), 24, 0.14, 0.78));
  [1.09, 1.91].forEach((turn) => kit.add("satin", tube((t) => seatBack(PI * turn, t, 0.002), 0.011, 0.14, 0.7), null, metals.rose));
  kit.add("satin", slab(0.36, 0.4, 0.2, 0.04), matrix(spots.driver, 0.165, 0.27, 0, -PI / 2), "#120a0c");
};

const rimSpot = (angle, turn) => {
  const grip = 0.0155 * (1 + 0.16 * Math.cos(angle) ** 2);
  const x = 0.192 * Math.cos(angle);
  const low = 0.188 * Math.sin(angle) + 0.146;
  const y = (low + Math.sqrt(low * low + 0.0006)) / 2 - 0.146;
  const out = new THREE.Vector2(x, y).normalize();
  return new THREE.Vector3(x + out.x * Math.cos(turn) * grip, y + out.y * Math.cos(turn) * grip, Math.sin(turn) * grip * 1.12);
};
const rim = (from, to, cols) => surface(cols, 16, (s, t) => rimSpot(from + (to - from) * s, -t * Math.PI * 2));

const steering = () => {
  const kit = createKit();
  const { PI } = Math;
  const grip = 0.86;
  kit.add("satin", rim(-grip, grip, 28), null, leather.dark);
  kit.add("satin", rim(PI - grip, PI + grip, 28), null, leather.dark);
  kit.add("gloss", rim(grip, PI - grip, 28), null, "#120c0e");
  kit.add("gloss", rim(PI + grip, PI * 2 - grip, 36), null, "#120c0e");
  [grip, PI - grip, PI + grip, -grip].forEach((angle) => {
    const ring = surface(3, 16, (s, t) => {
      const spot = rimSpot(angle + (s - 0.5) * 0.028, -t * PI * 2);
      const core = rimSpot(angle, 0).add(rimSpot(angle, PI)).multiplyScalar(0.5);
      return core.add(spot.sub(core).multiplyScalar(1.05));
    });
    kit.add("satin", ring, null, metals.silver);
  });
  kit.add("glow", rim(PI / 2 - 0.045, PI / 2 + 0.045, 4).scale(1.006, 1.006, 1.08), null, "#e58fb4");
  kit.add("satin", slab(0.15, 0.112, 0.036, 0.044, 0.014), matrix(0, -0.004, -0.004), leather.dark);
  kit.add("satin", slab(0.162, 0.124, 0.02, 0.05, 0.006), matrix(0, -0.004, -0.014), metals.silver);
  kit.add("satin", new THREE.TorusGeometry(0.019, 0.0018, 8, 40), matrix(0, 0, 0.015), metals.silver);
  [-1, 1].forEach((side) => {
    kit.add("satin", slab(0.115, 0.034, 0.014, 0.012), matrix(side * 0.126, 0.004, -0.011, 0, 0, side * 0.05), metals.silver);
    kit.add("gloss", slab(0.066, 0.027, 0.014, 0.012), matrix(side * 0.112, 0.004, -0.006, 0, 0, side * 0.05), "#0d090b");
    kit.add("satin", slab(0.02, 0.11, 0.01, 0.009), matrix(side * 0.036, -0.1, -0.012, 0, 0, side * 0.24), metals.silver);
    kit.add("satin", slab(0.034, 0.095, 0.006, 0.014), matrix(side * 0.142, 0.055, -0.036, 0, 0, side * -0.22), metals.night);
  });
  return kit;
};

const lineShader = {
  vertexShader: `
    varying float vAlong;
    void main() {
      vAlong = uv.x;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 tint;
    uniform float level;
    uniform float sweep;
    varying float vAlong;
    void main() {
      float beam = exp(-pow((vAlong - sweep) * 9.0, 2.0));
      gl_FragColor = vec4(tint * level + vec3(1.0, 0.86, 0.92) * beam * 0.7, 1.0);
      #include <colorspace_fragment>
    }
  `,
};

const washShader = {
  vertexShader: `
    varying vec2 vSpot;
    void main() {
      vSpot = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 tint;
    uniform float level;
    uniform float sweep;
    varying vec2 vSpot;
    void main() {
      float edge = smoothstep(0.0, 0.13, vSpot.x) * smoothstep(1.0, 0.87, vSpot.x);
      float near = exp(-abs(vSpot.y - 0.572) * 10.0);
      float beam = exp(-pow((vSpot.x - sweep - (vSpot.y - 0.5) * 0.12) * 8.0, 2.0)) * smoothstep(0.0, 0.2, vSpot.y) * smoothstep(1.0, 0.75, vSpot.y);
      float a = (near * level * 0.55 + beam * 0.26) * edge;
      gl_FragColor = vec4(tint * a, a);
      #include <colorspace_fragment>
    }
  `,
};

const ease = (from, to, t) => THREE.MathUtils.smootherstep(t, from, to);

export const moments = (t) => ({
  light: ease(0, 1.6, t) * (1 + 0.16 * ease(0.9, 2, t) * (1 - ease(3.6, startLength, t))),
  sweep: -0.35 + 1.7 * ease(0.6, 2.4, t),
  home: ease(1.4, 2.8, t),
  dial: ease(2.5, 4.8, t),
});

export function createCockpit({ seat, image, materials, keep, writing, calm }) {
  const group = new THREE.Group();
  group.applyMatrix4(seat);

  const solid = { ...materials };
  [
    ["satin", 0.75],
    ["metal", 1.5],
    ["gloss", 1.1],
  ].forEach(([name, shine]) => {
    solid[name] = keep(materials[name].clone());
    Object.assign(solid[name], { side: THREE.DoubleSide, envMap: studioTexture, envMapIntensity: shine });
  });
  solid.satin.roughness = 0.62;
  const [first, second] = widths(image);
  const wide = first + second + picture.gap + picture.edge * 2;

  const kit = createKit();
  const paint = [];
  shell(kit, paint);
  kit.add("satin", band(0, recess, 34), null, leather.dark);
  kit.add("satin", band(recess, outline.length, 26), null, leather.deep);
  kit.add("satin", line(3.9, 0.003), null, metals.rose);
  kit.add("satin", line(6.6, 0.003), null, metals.rose);
  stitches(kit, (t) => dash(t, 2.55, 0.002), 90, 0.05, 0.95);
  panorama(kit, wide);
  middle(kit);
  const post = matrix(...spots.wheel);
  kit.add("satin", slab(0.15, 0.12, 0.2, 0.04), at(post, 0, -0.005, -0.16), leather.deep);
  [-1, 1].forEach((side) =>
    kit.add("satin", slab(0.15, 0.018, 0.012, 0.008), at(post, side * 0.12, 0.018, -0.075, 0, 0, side * 0.12), "#171012"),
  );
  group.add(kit.build(solid).group);

  const red = keep(
    new THREE.MeshStandardMaterial({
      color: "#960f38",
      metalness: 0.72,
      roughness: 0.14,
      envMap: studioTexture,
      envMapIntensity: 4.4,
      side: THREE.DoubleSide,
    }),
  );
  paint.forEach((geometry) => group.add(new THREE.Mesh(geometry, red)));

  const wheel = new THREE.Group();
  wheel.applyMatrix4(post);
  wheel.add(steering().build(solid).group);
  group.add(wheel);

  const soft = keep(solid.satin.clone());
  soft.emissive = new THREE.Color("#ff7fb0");
  soft.emissiveIntensity = 0;
  soft.envMapIntensity = 1.25;
  const sitting = createKit();
  chair(sitting);
  group.add(sitting.build({ ...solid, satin: soft }).group);

  const glow = { tint: { value: new THREE.Color(pink) }, level: { value: 0 }, sweep: { value: -1 } };
  const lines = [line(recess, 0.006), line(7.4, 0.003)].map((geometry) => prepare(geometry));
  group.add(new THREE.Mesh(mergeGeometries(lines), keep(new THREE.ShaderMaterial({ uniforms: glow, ...lineShader }))));
  lines.forEach((geometry) => geometry.dispose());

  const wash = new THREE.Mesh(
    band(1.6, 8.2, 40, 0.004, 0.02),
    keep(
      new THREE.ShaderMaterial({
        uniforms: glow,
        ...washShader,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    ),
  );
  wash.renderOrder = 3;
  group.add(wash);

  const lamp = keep(
    new THREE.MeshBasicMaterial({
      map: glowTexture,
      color: pink,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  [
    [1.5, 1, -0.1, 0.072, 0.02],
    [1, 0.7, 0.55, 0.073, 0.2],
  ].forEach(([w, d, x, y, z]) => {
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lamp);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(x, y, z);
    pool.renderOrder = 3;
    group.add(pool);
  });

  const size = [wide - 0.012, picture.h + picture.edge * 2 - 0.012];
  const panel = createScreen({ wide: size[0], high: size[1], low: 0.03, keep });
  group.add(new THREE.Mesh(sheet(...size), panel.material));

  const face = writing(256, 256, (ctx, w) => {
    ctx.translate(w / 2, w / 2);
    ctx.fillStyle = "#1b1114";
    ctx.beginPath();
    ctx.arc(0, 0, 126, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 9;
    ctx.strokeStyle = colors.milkshake;
    ctx.beginPath();
    ctx.arc(0, 0, 112, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = colors.cream;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `400 72px ${display}`;
    ctx.fillText("START", 0, 6);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  });
  const knob = new THREE.Group();
  knob.applyMatrix4(matrix(...deck));
  const button = new THREE.Group();
  const cap = new THREE.Mesh(
    new THREE.CircleGeometry(0.038, 48),
    keep(new THREE.MeshBasicMaterial({ map: face, toneMapped: false, transparent: true })),
  );
  cap.position.z = 0.0065;
  const stem = createKit();
  stem.add("satin", new THREE.CylinderGeometry(0.039, 0.039, 0.012, 48), matrix(0, 0, 0, 0, Math.PI / 2), metals.silver);
  button.add(cap, stem.build(solid).group);
  knob.add(button);
  group.add(knob);

  const unseen = keep(new THREE.MeshBasicMaterial({ visible: false }));
  const block = (w, h, d, parent = group, ...spot) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), unseen);
    mesh.applyMatrix4(matrix(...spot));
    parent.add(mesh);
    return mesh;
  };
  const press = block(0.15, 0.15, 0.09, knob, 0, 0, 0.02);
  const place = new THREE.Group();
  group.add(place);
  const parts = [block(0.52, 0.95, 0.24, place, spots.driver, 0.76, 0.55, 0, 0.18), block(0.5, 0.24, 0.55, place, spots.driver, 0.32, 0.25)];

  let clock = startLength;
  let old = null;
  let now = { ...moments(startLength), home: 0 };
  let begun = false;
  let lit = 0;
  let warm = 0;
  let down = 0;

  const start = () => {
    down = 1;
    begun = true;
    old = now;
    clock = calm ? startLength : now.light > 0.3 ? -0.45 : 0;
  };

  const update = (time) => {
    if (clock < startLength) clock = Math.min(startLength, clock + time);
    if (clock < 0) {
      const k = smooth(-clock / 0.45, 0, 1);
      now = Object.fromEntries(Object.entries(old).map(([name, value]) => [name, value * k]));
      now.sweep = -1;
    } else if (begun) now = moments(clock);
    glow.level.value = 0.08 + now.light * 0.8;
    glow.sweep.value = now.sweep;
    lamp.opacity = 0.03 + now.light * 0.27;
    Object.entries(panel.show).forEach(([name, uniform]) => (uniform.value = now[name]));

    down = Math.max(0, down - time * 3.5);
    button.position.z = 0.03 - 0.009 * Math.sin(Math.min(1, down) * Math.PI);
    lit += ((press.userData.on ? 1 : 0) - lit) * 0.2;
    cap.material.color.setScalar(0.62 + now.light * 0.2 + lit * 0.4);
    warm += ((place.userData.on ? 1 : 0) - warm) * 0.16;
    soft.emissiveIntensity = warm * 0.085;
  };

  return {
    group,
    load: panel.load,
    press,
    place,
    parts,
    update,
    start,
  };
}
