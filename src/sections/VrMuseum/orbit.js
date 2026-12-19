import * as THREE from "three";
import { colors, display, loadImage, logoRatio, logoTexture, paint, ringTexture, toTexture } from "./paint";
import row1 from "../../assets/vr/orbit-1.webp";
import row2 from "../../assets/vr/orbit-2.webp";
import row3 from "../../assets/vr/orbit-3.webp";
import row4 from "../../assets/vr/orbit-4.webp";

const rows = [
  { src: row1, y: 3.0, dir: -1, ring: 4.7 },
  { src: row2, y: 2.18, dir: 1, ring: 3.9 },
  { src: row3, y: 1.36, dir: -1, ring: 3.1 },
  { src: row4, y: 0.54, dir: 1, ring: 2.3 },
];

const radius = 4.2;
const tall = 0.6;
const speed = 0.13;

export const orbitRings = rows.map((row) => row.ring);

const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;

const ribbonVertex = `
  varying vec2 vUv;
  varying float vSide;
  void main() {
    vUv = uv;
    vec4 spot = modelMatrix * vec4(position, 1.0);
    vSide = abs(atan(spot.x, -spot.z)) / 3.14159265;
    gl_Position = projectionMatrix * viewMatrix * spot;
  }
`;

const ribbonFragment = `
  uniform sampler2D map;
  uniform float open;
  uniform float opacity;
  uniform float light;
  varying vec2 vUv;
  varying float vSide;
  void main() {
    if (vSide > open) discard;
    vec3 c = texture2D(map, vec2((1.0 - vUv.x) * 2.0, vUv.y)).rgb;
    float edge = smoothstep(0.035, 0.0, open - vSide) * step(open, 0.995);
    c = mix(c, vec3(0.98, 0.83, 0.74), max(edge, light));
    gl_FragColor = vec4(c, opacity);
    #include <colorspace_fragment>
  }
`;

const lineFragment = `
  uniform float open;
  uniform float opacity;
  uniform vec3 tint;
  varying vec2 vUv;
  varying float vSide;
  void main() {
    if (vSide > open) discard;
    gl_FragColor = vec4(tint, opacity);
    #include <colorspace_fragment>
  }
`;

const logoFragment = `
  uniform sampler2D map;
  uniform float reveal;
  uniform float opacity;
  uniform vec3 tint;
  uniform vec3 glow;
  varying vec2 vUv;
  void main() {
    float a = texture2D(map, vUv).a;
    float line = reveal * 1.3 - 0.15;
    float shown = smoothstep(line + 0.04, line - 0.04, vUv.x);
    float band = smoothstep(0.16, 0.0, abs(vUv.x - line)) * (1.0 - smoothstep(0.9, 1.0, reveal));
    gl_FragColor = vec4(mix(tint, glow, band), a * shown * opacity);
    #include <colorspace_fragment>
  }
`;

const flatVertex = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export function createOrbit({ calm, keep }) {
  const length = calm ? 9 : 18;
  const group = new THREE.Group();
  const shade = { transparent: true, depthWrite: false };

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(4.75, 48, 32),
    keep(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, dithering: true, ...shade })),
  );
  const { position } = dome.geometry.attributes;
  const tones = new Float32Array(position.count * 3);
  const dark = new THREE.Color("#0f0707");
  const warm = new THREE.Color("#3a1d22");
  const tone = new THREE.Color();
  for (let i = 0; i < position.count; i++) {
    tone.copy(dark).lerp(warm, Math.exp(-Math.pow(position.getY(i) / 1.9, 2)) * 0.85);
    tone.toArray(tones, i * 3);
  }
  dome.geometry.setAttribute("color", new THREE.BufferAttribute(tones, 3));
  dome.position.y = 1.6;
  dome.renderOrder = 5;

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(4.75, 64),
    keep(new THREE.MeshBasicMaterial({ color: "#1b0e0f", ...shade })),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0.02;
  ground.renderOrder = 6;
  const ring = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 2.4),
    keep(new THREE.MeshBasicMaterial({ map: ringTexture, toneMapped: false, ...shade })),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  ring.renderOrder = 7;
  group.add(dome, ground, ring);

  const logo = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56 * logoRatio, 0.56),
    keep(
      new THREE.ShaderMaterial({
        uniforms: {
          map: { value: keep(logoTexture()) },
          reveal: { value: 0 },
          opacity: { value: 1 },
          tint: { value: new THREE.Color(colors.milkshake) },
          glow: { value: new THREE.Color("#ffe9f2") },
        },
        vertexShader: flatVertex,
        fragmentShader: logoFragment,
        ...shade,
      }),
    ),
  );
  logo.position.set(0, 1.78, -3);
  logo.renderOrder = 8;

  let titleMap = null;
  const title = new THREE.Mesh(
    new THREE.PlaneGeometry(2.3, 0.26),
    keep(new THREE.MeshBasicMaterial({ toneMapped: false, opacity: 0, ...shade })),
  );
  title.position.set(0, 1.3, -3);
  title.renderOrder = 8;
  group.add(logo, title);

  const shell = new THREE.CylinderGeometry(radius, radius, tall, 120, 1, true);
  const rim = new THREE.CylinderGeometry(radius - 0.004, radius - 0.004, 0.016, 120, 1, true);
  const bands = rows.map((row, i) => {
    const holder = new THREE.Group();
    const open = { value: 0 };
    const skin = keep(
      new THREE.ShaderMaterial({
        uniforms: { map: { value: null }, open, opacity: { value: 0 }, light: { value: 0 } },
        vertexShader: ribbonVertex,
        fragmentShader: ribbonFragment,
        side: THREE.BackSide,
        ...shade,
      }),
    );
    const line = keep(
      new THREE.ShaderMaterial({
        uniforms: { open, opacity: { value: 0 }, tint: { value: new THREE.Color("#ffd3e4") } },
        vertexShader: ribbonVertex,
        fragmentShader: lineFragment,
        side: THREE.BackSide,
        ...shade,
      }),
    );
    const face = new THREE.Mesh(shell, skin);
    const rims = [-1, 1].map((side) => {
      const mesh = new THREE.Mesh(rim, line);
      mesh.renderOrder = 8;
      mesh.userData.side = side;
      return mesh;
    });
    face.renderOrder = 7;
    holder.add(face, ...rims);
    group.add(holder);
    return { ...row, holder, face, rims, skin, line, open, angle: i * 0.7 };
  });

  const load = async () => {
    for (const band of bands) {
      const canvas = await loadImage(band.src, 4096);
      if (!canvas) continue;
      const texture = keep(toTexture(canvas));
      texture.wrapS = THREE.RepeatWrapping;
      texture.anisotropy = 8;
      band.skin.uniforms.map.value = texture;
    }
  };

  const write = () => {
    if (titleMap) titleMap.dispose();
    titleMap = keep(
      paint(1600, 180, (ctx, w, h) => {
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = colors.cream;
        ctx.font = `400 118px ${display}`;
        ctx.fillText("BEYOND THE FRAME", w / 2, h / 2 + 4);
      }),
    );
    title.material.map = titleMap;
    title.material.needsUpdate = true;
  };

  let last = 0;
  const stage = (t) => {
    const step = Math.max(0, Math.min(0.1, t - last));
    last = t;
    group.visible = t < length;
    if (!group.visible) return;
    const k = calm ? t * 2 : t;
    const away = 1 - smooth((k - 4.5) / 0.9);
    logo.material.uniforms.reveal.value = calm ? 1 : smooth((k - 0.5) / 2.2);
    logo.material.uniforms.opacity.value = calm ? smooth(k / 1.4) * away : away;
    title.material.opacity = smooth((k - 2.3) / 1) * away;
    logo.visible = k < 5.5;
    title.visible = k < 5.5;
    const pace = calm ? 0 : smooth((k - 6) / 1.5) * (1 - smooth((k - 12) / 2.4));
    bands.forEach((band, i) => {
      const on = k - 5.5 - i * 0.22;
      const fold = calm ? 0 : smooth((k - 14.1 - i * 0.18) / 0.9);
      const rise = calm ? 0 : smooth((k - 14.9 - i * 0.18) / 1.7);
      const gone = calm ? 1 - smooth((k - 14) / 1.4) : 1;
      band.holder.visible = on > 0;
      band.open.value = calm ? 1 : smooth(on / 1.7);
      band.angle += band.dir * speed * pace * step;
      band.holder.rotation.y = band.angle;
      const size = mix(1, band.ring / radius, rise);
      band.holder.scale.set(size, 1, size);
      band.holder.position.y = mix(band.y, 6.33, rise);
      const flat = Math.max(0.02, 1 - fold);
      band.face.scale.y = flat;
      band.face.visible = fold < 0.99;
      band.skin.uniforms.light.value = fold;
      band.skin.uniforms.opacity.value = (calm ? smooth(on / 1.4) : 1) * gone;
      band.line.uniforms.opacity.value = (calm ? smooth(on / 1.4) : 1) * gone;
      band.rims.forEach((item) => (item.position.y = item.userData.side * (tall / 2 + 0.028) * flat));
    });
    const clear = 1 - smooth((k - (calm ? 15.2 : 15.4)) / 2.2);
    dome.material.opacity = clear;
    ground.material.opacity = clear;
    ring.material.opacity = clear * 0.75;
  };

  stage(length);

  return {
    group,
    length,
    load,
    write,
    stage,
    start: () => (last = 0),
    hides: (t) => t < (calm ? 7.4 : 15.1),
  };
}
