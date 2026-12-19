import * as THREE from "three";

export const hubRadius = 7.5;
export const hubHeight = 6.4;
export const lane = 1.8;
export const doorHeight = 3.5;
export const halls = [
  { radius: 7.2, height: 5.2 },
  { radius: 9, height: 5.4 },
  { radius: 6.7, height: 4.9 },
  { radius: 6.9, height: 5 },
].map((hall) => ({ ...hall, reach: 10.5 + hall.radius }));

const margin = 0.42;

export const wingAngles = [0, 1, 2, 3].map((i) => Math.PI / 4 + (i * Math.PI) / 2);

export const frameOf = (angle, x = 0, z = 0) => {
  const dx = Math.sin(angle);
  const dz = -Math.cos(angle);
  const sx = Math.cos(angle);
  const sz = Math.sin(angle);
  return {
    angle,
    x,
    z,
    at: (phi, r, y = 0) =>
      new THREE.Vector3(
        x + r * (Math.cos(phi) * dx + Math.sin(phi) * sx),
        y,
        z + r * (Math.cos(phi) * dz + Math.sin(phi) * sz),
      ),
    move: (u, v, y = 0) => new THREE.Vector3(x + dx * u + sx * v, y, z + dz * u + sz * v),
  };
};

export const hubFrame = frameOf(0);
export const laneFrames = wingAngles.map((angle) => frameOf(angle));
export const hallFrames = wingAngles.map((angle, i) => {
  const middle = laneFrames[i].move(halls[i].reach, 0);
  return frameOf(angle, middle.x, middle.z);
});

const toWing = (wing, x, z) => {
  const a = wingAngles[wing];
  return { u: x * Math.sin(a) - z * Math.cos(a), v: x * Math.cos(a) + z * Math.sin(a) };
};

export const blockers = [];

export const addBlocker = (x, z, r) => blockers.push({ x, z, r });

const inHub = (x, z) => Math.hypot(x, z) < hubRadius - margin;

const inLane = (wing, x, z) => {
  const { u, v } = toWing(wing, x, z);
  return Math.abs(v) < lane - margin && u > hubRadius - 1.2 && u < 11.8;
};

const inHall = (wing, x, z) => {
  const { u, v } = toWing(wing, x, z);
  return Math.hypot(u - halls[wing].reach, v) < halls[wing].radius - margin;
};

export const inside = (x, z) => inHub(x, z) || [0, 1, 2, 3].some((i) => inLane(i, x, z) || inHall(i, x, z));

export const canStand = (x, z) =>
  inside(x, z) && !blockers.some((b) => Math.hypot(x - b.x, z - b.z) < b.r + margin * 0.8);

export const placeOf = (x, z) => {
  if (Math.hypot(x, z) < hubRadius) return null;
  let best = 0;
  let far = -Infinity;
  [0, 1, 2, 3].forEach((i) => {
    const { u } = toWing(i, x, z);
    if (u > far) {
      far = u;
      best = i;
    }
  });
  return best;
};

const around = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)]);

export const closeness = (x, z) => {
  let blocked = 0;
  around.forEach(([a, b]) => {
    if (!canStand(x + a * 0.5, z + b * 0.5)) blocked += 1;
  });
  return blocked / 3;
};

export const slide = (from, x, z) => {
  if (canStand(x, z)) return { x, z };
  if (canStand(x, from.z)) return { x, z: from.z };
  if (canStand(from.x, z)) return { x: from.x, z };
  return { x: from.x, z: from.z };
};
