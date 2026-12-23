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

export const hubRim = 5.8;
export const laneRim = 1.3;
export const rims = [5.35, 6.9, 4.55, 5];
const stage = { wing: 1, phi: 1.66, r: 7.45, size: 1.62 };
const margin = 0.42;
const toe = 0.15;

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

export const rimAt = (wing, phi) => {
  const rim = rims[wing];
  if (wing !== stage.wing) return rim;
  const side = stage.r * Math.sin(phi - stage.phi);
  const ahead = stage.r * Math.cos(phi - stage.phi);
  if (ahead < 0 || Math.abs(side) >= stage.size) return rim;
  return Math.min(rim, ahead - Math.sqrt(stage.size * stage.size - side * side));
};

const inHub = (x, z) => Math.hypot(x, z) < hubRim - toe;

const inLane = (wing, x, z) => {
  const { u, v } = toWing(wing, x, z);
  return Math.abs(v) < laneRim - toe && u > hubRim - 0.8 && u < halls[wing].reach - rims[wing] + 0.8;
};

const inHall = (wing, x, z) => {
  const { u, v } = toWing(wing, x, z);
  const gap = u - halls[wing].reach;
  return Math.hypot(gap, v) < rimAt(wing, Math.atan2(v, gap)) - toe;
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

const clear = (a, b, skip = 0) => {
  const gap = Math.hypot(b.x - a.x, b.z - a.z);
  for (let d = skip; d < gap; d += 0.12) {
    if (!canStand(a.x + ((b.x - a.x) * d) / gap, a.z + ((b.z - a.z) * d) / gap)) return false;
  }
  return canStand(b.x, b.z);
};

let stops = null;

const network = () => {
  const spots = [new THREE.Vector3()];
  const circle = (frame, r, count) => {
    for (let i = 0; i < count; i++) spots.push(frame.at((i * Math.PI * 2) / count, r));
  };
  circle(hubFrame, 4, 8);
  wingAngles.forEach((angle, i) => {
    spots.push(laneFrames[i].move(hubRim - 0.5, 0), laneFrames[i].move(halls[i].reach - rims[i] + 0.5, 0));
    spots.push(hallFrames[i].at(0, 0));
    circle(hallFrames[i], rims[i] * 0.55, 8);
    circle(hallFrames[i], rims[i] - 0.35, 14);
  });
  stops = spots.filter((spot) => canStand(spot.x, spot.z)).map((spot) => ({ spot, near: null }));
};

const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export const findPath = (from, to) => {
  if (clear(from, to, 0.3)) return [to];
  if (!stops) network();
  stops.forEach((stop) => {
    stop.cost = clear(from, stop.spot, 0.3) ? distance(from, stop.spot) : Infinity;
    stop.back = null;
    stop.done = false;
  });
  for (;;) {
    const next = stops.reduce((best, stop) => (!stop.done && stop.cost < (best ? best.cost : Infinity) ? stop : best), null);
    if (!next) return null;
    next.done = true;
    if (clear(next.spot, to)) {
      const path = [to];
      for (let stop = next; stop; stop = stop.back) path.unshift(stop.spot);
      return path;
    }
    if (!next.near) next.near = stops.filter((stop) => stop !== next && distance(stop.spot, next.spot) < 9 && clear(next.spot, stop.spot));
    next.near.forEach((stop) => {
      const cost = next.cost + distance(next.spot, stop.spot);
      if (cost >= stop.cost) return;
      stop.cost = cost;
      stop.back = next;
    });
  }
};

export const slide = (from, x, z) => {
  if (canStand(x, z)) return { x, z };
  if (canStand(x, from.z)) return { x, z: from.z };
  if (canStand(from.x, z)) return { x: from.x, z };
  return { x: from.x, z: from.z };
};
