import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { matrix, prepare } from "./bake";
import { hallFrames, halls, hubFrame, hubRim, laneFrames, laneRim, rimAt, rims, wingAngles } from "./plan";
import { paint } from "./paint";

const foot = (ctx, x, y, side) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(side, 1);
  ctx.rotate(0.1);
  ctx.beginPath();
  ctx.moveTo(-6, -92);
  ctx.bezierCurveTo(30, -100, 46, -60, 42, -20);
  ctx.bezierCurveTo(40, 4, 32, 16, 30, 30);
  ctx.lineTo(-26, 30);
  ctx.bezierCurveTo(-30, 8, -42, -18, -40, -48);
  ctx.bezierCurveTo(-38, -76, -24, -90, -6, -92);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-26, 46);
  ctx.lineTo(29, 46);
  ctx.bezierCurveTo(32, 74, 26, 94, 2, 94);
  ctx.bezierCurveTo(-22, 94, -28, 74, -26, 46);
  ctx.fill();
  ctx.restore();
};

const arrow = (ctx, y, wide) => {
  ctx.beginPath();
  ctx.moveTo(256 - wide, y + wide * 0.62);
  ctx.lineTo(256, y);
  ctx.lineTo(256 + wide, y + wide * 0.62);
  ctx.stroke();
};

export const drawFeet = (ctx) => {
  foot(ctx, 190, 330, -1);
  foot(ctx, 322, 330, 1);
};

const stepTexture = paint(512, 512, (ctx) => {
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 22;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  drawFeet(ctx);
  arrow(ctx, 122, 62);
  ctx.globalAlpha = 0.5;
  arrow(ctx, 62, 46);
});
stepTexture.anisotropy = 8;

const viewTexture = paint(512, 512, (ctx) => {
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.beginPath();
  ctx.roundRect(66, 180, 380, 300, 70);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  drawFeet(ctx);
  ctx.beginPath();
  ctx.moveTo(256, 104);
  ctx.lineTo(302, 152);
  ctx.lineTo(210, 152);
  ctx.closePath();
  ctx.fill();
});
viewTexture.anisotropy = 8;

const decal = (map, color, opacity) =>
  new THREE.MeshBasicMaterial({ map, color, opacity, transparent: true, depthWrite: false, toneMapped: false });

export const createStep = (color, size) => {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), decal(stepTexture, color, 1));
  mesh.renderOrder = 4;
  mesh.visible = false;
  return mesh;
};

export const viewMarks = (spots, color) => {
  const list = spots.map(({ spot, turn }) =>
    prepare(new THREE.PlaneGeometry(0.62, 0.62), matrix(spot.x, 0.014, spot.z, turn, -Math.PI / 2)),
  );
  const mesh = new THREE.Mesh(mergeGeometries(list), decal(viewTexture, color, 0.8));
  mesh.renderOrder = 3;
  return mesh;
};

const outline = () => {
  const points = [];
  const line = (from, to, count, spot) => {
    for (let i = 0; i <= count; i++) points.push(spot(from + ((to - from) * i) / count));
  };
  const door = Math.asin(laneRim / hubRim);
  const start = Math.sqrt(hubRim * hubRim - laneRim * laneRim);
  wingAngles.forEach((angle, i) => {
    const gap = Math.asin(laneRim / rims[i]);
    const end = halls[i].reach - Math.sqrt(rims[i] * rims[i] - laneRim * laneRim);
    line(angle - Math.PI / 2 + door, angle - door, 48, (phi) => hubFrame.at(phi, hubRim));
    line(start, end, 16, (u) => laneFrames[i].move(u, -laneRim));
    line(-Math.PI + gap, Math.PI - gap, 220, (phi) => hallFrames[i].at(phi, rimAt(i, phi)));
    line(end, start, 16, (u) => laneFrames[i].move(u, laneRim));
  });
  return points.filter((spot, i) => spot.distanceTo(points[(i || points.length) - 1]) > 0.01);
};

const borderVertex = `
  attribute float across;
  attribute float up;
  uniform vec2 spot;
  uniform float awake;
  varying float vAcross;
  varying float vUp;
  varying float vNear;
  varying float vFar;
  void main() {
    vec3 p = position;
    vNear = smoothstep(2.4, 0.5, distance(p.xz, spot)) * awake;
    p.y += up * mix(0.2, 0.8, vNear);
    vAcross = across;
    vUp = up;
    vFar = distance(p.xz, vec2(0.0, -6.4));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const borderFragment = `
  uniform float reach;
  varying float vAcross;
  varying float vUp;
  varying float vNear;
  varying float vFar;
  const vec3 cream = vec3(1.0, 0.95, 0.84);
  const vec3 pink = vec3(1.0, 0.36, 0.62);
  void main() {
    vec3 tint = pink;
    float a;
    if (vAcross < -0.5) {
      tint = mix(cream, pink, smoothstep(0.0, 0.3, vUp));
      a = pow(1.0 - vUp, 1.5) * mix(0.72, 0.92, vNear);
    } else {
      tint = mix(cream, pink, smoothstep(0.05, 0.065, vAcross));
      a = mix(1.0, 0.34, smoothstep(0.16, 0.18, vAcross)) * (1.0 - smoothstep(0.18, 0.46, vAcross));
      a *= smoothstep(0.0, 0.008, vAcross);
    }
    gl_FragColor = vec4(tint, a * smoothstep(vFar, vFar + 3.0, reach));
    #include <colorspace_fragment>
  }
`;

export const createBorder = (reach) => {
  const points = outline();
  const count = points.length;
  const positions = [];
  const across = [];
  const up = [];
  const index = [];
  const before = new THREE.Vector3();
  const after = new THREE.Vector3();
  const width = 0.46;
  for (let i = 0; i <= count; i++) {
    const spot = points[i % count];
    before.copy(spot).sub(points[(i - 1 + count) % count]).normalize();
    after.copy(points[(i + 1) % count]).sub(spot).normalize();
    const out = new THREE.Vector3(before.z + after.z, 0, -before.x - after.x).normalize();
    const far = width / Math.max(0.6, out.x * before.z - out.z * before.x);
    positions.push(spot.x, 0.017, spot.z, spot.x + out.x * far, 0.017, spot.z + out.z * far, spot.x, 0.017, spot.z, spot.x, 0.017, spot.z);
    across.push(0, width, -1, -1);
    up.push(0, 0, 0, 1);
    if (i === count) continue;
    [0, 2].forEach((k) => {
      const a = i * 4 + k;
      index.push(a, a + 1, a + 4, a + 1, a + 5, a + 4);
    });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("across", new THREE.Float32BufferAttribute(across, 1));
  geometry.setAttribute("up", new THREE.Float32BufferAttribute(up, 1));
  geometry.setIndex(index);
  const material = new THREE.ShaderMaterial({
    uniforms: { spot: { value: new THREE.Vector2() }, awake: { value: 0 }, reach },
    vertexShader: borderVertex,
    fragmentShader: borderFragment,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.renderOrder = 2;
  mesh.frustumCulled = false;
  return mesh;
};

const circleVertex = `
  varying vec2 vSpot;
  void main() {
    vSpot = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const circleFragment = `
  uniform float shown;
  varying vec2 vSpot;
  const vec3 cream = vec3(1.0, 0.95, 0.84);
  const vec3 pink = vec3(1.0, 0.36, 0.62);
  void main() {
    float r = length(vSpot);
    float soft = fwidth(r) + 0.002;
    float line = smoothstep(1.06 - soft, 1.06, r) * (1.0 - smoothstep(1.1, 1.1 + soft, r));
    float band = smoothstep(1.1 - soft, 1.1, r) * (1.0 - smoothstep(1.2, 1.2 + soft, r));
    float inside = (1.0 - smoothstep(1.06, 1.06 + soft, r)) * (0.07 + 0.3 * smoothstep(0.6, 1.06, r));
    float outside = smoothstep(1.2 - soft, 1.2, r) * (1.0 - smoothstep(1.2, 1.4, r)) * 0.3;
    float a = max(max(line, band), max(inside, outside));
    if (a < 0.01) discard;
    gl_FragColor = vec4(mix(pink, cream, line), a * shown);
    #include <colorspace_fragment>
  }
`;

export const createCircle = () => {
  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(1.42, 48),
    new THREE.ShaderMaterial({
      uniforms: { shown: { value: 0 } },
      vertexShader: circleVertex,
      fragmentShader: circleFragment,
      transparent: true,
      depthWrite: false,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.019;
  mesh.renderOrder = 3;
  return mesh;
};

export const runners = (kit, tone) => {
  kit.add("floor", new THREE.PlaneGeometry(1.7, 1.7, 4, 4), matrix(0, 0.003, 0, -wingAngles[0], -Math.PI / 2), tone);
  wingAngles.forEach((angle) => {
    const middle = hubFrame.at(angle, 3.085);
    kit.add("floor", new THREE.PlaneGeometry(1.7, 4.47, 6, 14), matrix(middle.x, 0.003, middle.z, -angle, -Math.PI / 2), tone);
  });
};
