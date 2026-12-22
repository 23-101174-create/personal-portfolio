import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { addBlocker, blockers, doorHeight, hallFrames, halls, hubFrame, hubHeight, hubRadius, lane, laneFrames, wingAngles } from "./plan";
import { arcWall, createKit, matrix, prepare, ringStrip, sector, strip } from "./bake";
import { at, metals, slab } from "./devices";
import { face, furnish, roomLamps, roomLooks, roomPlan, tone, wall } from "./rooms";
import { createCockpit } from "./cockpit";
import { createOrbit, orbitRings } from "./orbit";
import { wings } from "./exhibit";
import {
  body,
  colors,
  display,
  glowTexture,
  loadImage,
  logoRatio,
  logoTexture,
  makeCanvas,
  plasterTexture,
  ringTexture,
  shadowTexture,
  studioTexture,
  toTexture,
  wrap,
} from "./paint";

const full = Math.PI * 2;
const hubGap = Math.asin(lane / hubRadius);
const hubLook = { wall: tone.cocoa, ground: tone.cocoa, roof: tone.night, wash: { top: 0.7, low: 0.26, height: hubHeight } };
const glowTone = "#ffd3e4";

const coneShader = {
  vertexShader: `
    varying float vHigh;
    varying float vEdge;
    void main() {
      vHigh = uv.y;
      vec3 n = normalize(normalMatrix * normal);
      vec4 p = modelViewMatrix * vec4(position, 1.0);
      vEdge = abs(dot(n, normalize(-p.xyz)));
      gl_Position = projectionMatrix * p;
    }
  `,
  fragmentShader: `
    uniform vec3 tint;
    uniform float power;
    varying float vHigh;
    varying float vEdge;
    void main() {
      float a = pow(vEdge, 1.8) * (0.5 + 0.5 * vHigh * vHigh) * smoothstep(0.05, 0.42, vHigh) * power;
      gl_FragColor = vec4(tint * a, a);
      #include <colorspace_fragment>
    }
  `,
};

export function createWorld({ calm, max, upload }) {
  blockers.length = 0;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#120a0a");

  const disposables = [];
  const keep = (thing) => {
    disposables.push(thing);
    return thing;
  };

  const hemi = new THREE.HemisphereLight("#ffffff", "#a8929a", 1.15);
  const sun = new THREE.DirectionalLight("#fffafb", 1.1);
  sun.position.set(2, 6, 3);
  scene.add(hemi, sun);

  const soft = { transparent: true, depthWrite: false };
  const materials = {
    baked: keep(new THREE.MeshBasicMaterial({ vertexColors: true, map: plasterTexture, dithering: true, side: THREE.DoubleSide })),
    floor: keep(
      new THREE.MeshBasicMaterial({ vertexColors: true, map: plasterTexture, dithering: true, transparent: true, opacity: 0.92 }),
    ),
    satin: keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.05, side: THREE.DoubleSide })),
    metal: keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.85 })),
    gloss: keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0.3 })),
    glow: keep(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })),
    mirror: keep(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: THREE.BackSide })),
    shadow: keep(new THREE.MeshBasicMaterial({ map: shadowTexture, ...soft })),
  };

  const museum = new THREE.Group();
  scene.add(museum);

  const texts = [];
  const writing = (width, height, draw) => {
    const canvas = makeCanvas(width, height);
    const texture = keep(toTexture(canvas));
    texts.push(() => {
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, width, height);
      draw(ctx, width, height);
      texture.needsUpdate = true;
    });
    return texture;
  };

  const board = (group, texture, w, h, place) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      keep(new THREE.MeshBasicMaterial({ map: texture, toneMapped: false, ...soft })),
    );
    mesh.applyMatrix4(place);
    mesh.renderOrder = 3;
    group.add(mesh);
    return mesh;
  };

  const solids = [];
  const unseen = keep(new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }));
  const solid = (geometry, x, y, z, turn = 0) => {
    const mesh = new THREE.Mesh(geometry, unseen);
    mesh.position.set(x, y, z);
    mesh.rotation.y = turn;
    museum.add(mesh);
    solids.push(mesh);
  };
  const curved = (x, z, r, height, from, length, y = 0) =>
    solid(new THREE.CylinderGeometry(r, r, height, 40, 1, true, from, length), x, y + height / 2, z);

  const arts = [];
  let cabin = null;
  const tables = [];
  const loads = [[], [], [], [], []];

  const finish = (kit, home) => {
    const { group, parts, screens } = kit.build(materials);
    group.traverse((node) => {
      node.matrixAutoUpdate = false;
    });
    if (parts.mirror) parts.mirror.updateMatrix();
    const sets = new Map();
    screens.forEach((item) => {
      const key = `${item.src}|${item.lit ? 1 : 0}`;
      if (!sets.has(key)) sets.set(key, { ...item, list: [] });
      sets.get(key).list.push(prepare(item.geometry, item.place));
    });
    sets.forEach(({ src, lit, clear, list }) => {
      const Type = lit ? THREE.MeshStandardMaterial : THREE.MeshBasicMaterial;
      const material = keep(
        new Type({
          color: "#2a1a1a",
          toneMapped: false,
          transparent: !!clear,
          ...(lit && { roughness: 1, metalness: 0 }),
          ...(clear && { opacity: 0, polygonOffset: true, polygonOffsetFactor: -2 }),
        }),
      );
      const mesh = new THREE.Mesh(list.length > 1 ? mergeGeometries(list) : list[0], material);
      mesh.matrixAutoUpdate = false;
      group.add(mesh);
      home.push({ src, material });
    });
    museum.add(group);
    return { group, mirror: parts.mirror };
  };

  const focus = new THREE.Group();
  const focusRing = new THREE.Mesh(
    new THREE.RingGeometry(0.94, 1, 72),
    keep(new THREE.MeshBasicMaterial({ color: colors.sorbet, toneMapped: false, opacity: 0, ...soft })),
  );
  const focusGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 3.4),
    keep(
      new THREE.MeshBasicMaterial({
        map: glowTexture,
        color: colors.milkshake,
        toneMapped: false,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        ...soft,
      }),
    ),
  );
  [focusRing, focusGlow].forEach((mesh, i) => {
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.02 - i * 0.004;
    mesh.renderOrder = 2;
    focus.add(mesh);
  });
  museum.add(focus);

  const hub = () => {
    const doors = wingAngles.map((phi) => ({ phi, half: hubGap, top: doorHeight }));
    const sides = [Math.PI / 2, Math.PI * 1.5];
    const lamps = [
      { pos: hubFrame.at(-0.22, 4.6, hubHeight - 0.4), aim: hubFrame.at(0, hubRadius, 3), power: 1.7, cone: 0.7, fall: 0.05, color: "#fff9f5" },
      { pos: hubFrame.at(0.22, 4.6, hubHeight - 0.4), aim: hubFrame.at(0, hubRadius, 3), power: 1.7, cone: 0.7, fall: 0.05, color: "#fff9f5" },
      ...[...sides, Math.PI].map((phi) => ({
        pos: hubFrame.at(phi, 4.8, hubHeight - 0.4),
        aim: hubFrame.at(phi, hubRadius, 1.8),
        power: 1.7,
        cone: 0.6,
        fall: 0.05,
        color: "#fff9f5",
      })),
      { pos: new THREE.Vector3(0, 6.6, 0), power: 0.95, fall: 0.04, color: "#fff6f2" },
      ...wingAngles.map((phi) => ({ pos: hubFrame.at(phi, 6.6, 3), power: 0.45, fall: 0.5, color: "#fff0ee" })),
    ];
    const kit = createKit({ ambient: "#f4e8e4", level: 0.6, lights: lamps });
    const alcoves = sides.map((phi) => ({ phi, half: 0.33, top: 4.1, depth: 0.55, color: tone.sorbet, light: glowTone }));
    const back = { phi: Math.PI, half: 0.36, top: 4.1, depth: 0.45, color: tone.sorbet, light: glowTone };
    const order = [...doors, ...alcoves, back].map((gap) => ({ ...gap, phi: gap.phi < Math.PI / 4 - 0.01 ? gap.phi + full : gap.phi }));
    wall(kit, hubFrame, hubRadius, Math.PI / 4 - hubGap, Math.PI / 4 - hubGap + full, hubHeight, hubLook.wall, hubLook.wash, order);

    kit.add("baked", arcWall(hubFrame, hubRadius - 0.14, -0.43, 0.43, 0.55, 5.2), null, tone.wine, { top: 0.35, low: 0.1, height: 5.2 });
    [-0.43, 0.43].forEach((phi) =>
      kit.add("satin", new THREE.CylinderGeometry(0.045, 0.045, 4.65, 16), matrix(...Object.values(hubFrame.at(phi, hubRadius - 0.1, 2.875))), metals.brass),
    );
    [0.53, 5.22].forEach((y) => kit.add("glow", strip(hubFrame, hubRadius - 0.08, -0.43, 0.43, y, 0.016), null, "#ffc4dd"));

    for (let phi = Math.PI / 4; phi < Math.PI / 4 + full; phi += Math.PI / 2) {
      [-1, 1].forEach((side) => {
        const spot = hubFrame.at(phi + side * (hubGap + 0.085), hubRadius - 0.42);
        kit.add("baked", new THREE.CylinderGeometry(0.2, 0.22, hubHeight, 28, 26, true), matrix(spot.x, hubHeight / 2, spot.z), tone.milkshake, { top: 0.6, low: 0.45, height: hubHeight });
        kit.add("satin", new THREE.CylinderGeometry(0.28, 0.3, 0.12, 36), matrix(spot.x, 0.06, spot.z), metals.brass);
        kit.add("satin", new THREE.CylinderGeometry(0.29, 0.25, 0.14, 36), matrix(spot.x, hubHeight - 0.07, spot.z), metals.brass);
        kit.add("glow", new THREE.TorusGeometry(0.245, 0.012, 6, 48), matrix(spot.x, 0.14, spot.z, 0, Math.PI / 2), glowTone);
        kit.add("glow", new THREE.TorusGeometry(0.235, 0.012, 6, 48), matrix(spot.x, hubHeight - 0.16, spot.z, 0, Math.PI / 2), glowTone);
        kit.mark(spot.x, spot.z, 0.26);
        addBlocker(spot.x, spot.z, 0.28);
      });
    }

    sides.forEach((phi) => {
      const from = phi - 0.22;
      const to = phi + 0.22;
      const r0 = 6.35;
      const r1 = 6.85;
      kit.add("baked", sector(hubFrame, r0, r1, from, to, 0.46), null, tone.milkshake);
      kit.add("baked", arcWall(hubFrame, r0, from, to, 0.3, 0.46), null, tone.milkshake);
      kit.add("baked", arcWall(hubFrame, r1, from, to, 0.3, 0.46, true), null, tone.milkshake);
      kit.add("baked", sector(hubFrame, r0, r1, from, to, 0.3, -1), null, tone.night);
      kit.add("baked", arcWall(hubFrame, r0 + 0.12, from + 0.02, to - 0.02, 0, 0.3), null, tone.night);
      kit.add("glow", strip(hubFrame, r0 + 0.06, from + 0.01, to - 0.01, 0.29, 0.01), null, glowTone);
      [from, to].forEach((edge) => {
        const a = hubFrame.at(edge, (r0 + r1) / 2, 0.23);
        kit.add("satin", slab(r1 - r0, 0.46, 0.03, 0.02), matrix(a.x, a.y, a.z, -edge + Math.PI / 2), metals.brass);
      });
      [-0.18, -0.06, 0.06, 0.18].forEach((d) => {
        const spot = hubFrame.at(phi + d, 6.6);
        kit.mark(spot.x, spot.z, 0.3);
        addBlocker(spot.x, spot.z, 0.34);
      });
    });

    const inner = orbitRings[orbitRings.length - 1] - 0.35;
    const steps = [hubRadius + 0.3, ...orbitRings.map((r) => r - 0.12), inner];
    steps.slice(0, -1).forEach((r, i) => {
      const y = hubHeight + i * 0.16;
      kit.add("baked", sector(hubFrame, Math.max(steps[i + 1], 0.01), r, 0, full, y, -1), null, i % 2 ? tone.cocoa : hubLook.roof, null);
      kit.add("baked", arcWall(hubFrame, steps[i + 1], 0, full, y, y + 0.16), null, tone.milkshake, { top: 0.6, low: 0, height: y + 0.1 });
    });
    kit.add("baked", sector(hubFrame, 0, inner, 0, full, hubHeight + 0.8, -1), null, tone.sorbet, { top: 0.6, low: 0, height: 7 });
    orbitRings.forEach((r, i) => kit.add("glow", ringStrip(hubFrame, r, hubHeight + i * 0.16 - 0.03, 0.02), null, glowTone));
    kit.add("floor", sector(hubFrame, 0, hubRadius + 0.7, 0, full, 0), null, hubLook.ground);
    kit.add("satin", sector(hubFrame, 2.36, 2.4, 0, full, 0.004), null, metals.brass);
    kit.add("satin", sector(hubFrame, 5.5, 5.53, 0, full, 0.004), null, metals.brass);
    kit.add("glow", strip(hubFrame, hubRadius - 0.03, -hubGap * 2, hubGap * 2, 0.03, 0.01), null, glowTone);

    wingAngles.forEach((angle, wing) => lanes(kit, angle, wing));

    const built = finish(kit, loads[4]);
    const { group } = built;

    const logo = board(group, keep(logoTexture()), 4.1, 4.1 / logoRatio, face(hubFrame, 0, hubRadius - 0.55, 3.45));
    logo.material.color.set(colors.milkshake);
    const halo = board(group, glowTexture, 6.4, 3.4, face(hubFrame, 0, hubRadius - 0.6, 3.4));
    halo.material.color.set("#e79fc1");
    halo.material.opacity = 0.42;
    halo.material.blending = THREE.AdditiveBlending;
    halo.renderOrder = 2;

    board(
      group,
      writing(1600, 200, (ctx, w, h) => {
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = colors.cream;
        ctx.font = `400 128px ${display}`;
        ctx.fillText("BEYOND THE FRAME", w / 2, h / 2 + 6);
      }),
      2.9,
      0.3625,
      face(hubFrame, 0, hubRadius - 0.55, 2.6),
    );
    board(
      group,
      writing(1200, 300, (ctx, w) => {
        ctx.textAlign = "center";
        ctx.fillStyle = colors.sorbet;
        ctx.font = `400 52px ${body}`;
        ctx.fillText("Four rooms of my work.", w / 2, 90);
        ctx.fillText("Walk through any door to start.", w / 2, 170);
      }),
      2.9,
      0.725,
      face(hubFrame, 0, hubRadius - 0.55, 1.95),
    );

    const deep = (phi, y) => face(hubFrame, phi, hubRadius + 0.28, y);
    const panel = (draw) => writing(1400, 1000, draw);
    const heading = (ctx, text) => {
      ctx.fillStyle = tone.wine;
      ctx.font = `400 138px ${display}`;
      ctx.fillText(text, 0, 140);
      ctx.fillStyle = colors.bg;
    };
    board(
      group,
      panel((ctx) => {
        heading(ctx, "THE ROOMS");
        wings.forEach((wing, i) => {
          ctx.font = `400 88px ${display}`;
          ctx.fillText(wing.name.toUpperCase(), 0, 330 + i * 170);
          ctx.font = `600 42px ${body}`;
          ctx.fillText(`${wing.works.length} pieces`, 0, 388 + i * 170);
        });
      }),
      3.5,
      2.5,
      deep(sides[0], 2.3),
    );
    board(
      group,
      panel((ctx) => {
        heading(ctx, "HOW TO MOVE");
        ctx.font = `600 56px ${body}`;
        [
          "Left stick to walk, right stick to turn",
          "Point at the floor and press to jump there",
          "Point at a piece and press the trigger to open it",
          "The menu button stays in front of you",
          "On a computer: W A S D to walk, drag to look around, click to open",
        ].reduce((y, line) => wrap(ctx, line, 0, y, 1380, 70) + 40, 270);
      }),
      3.5,
      2.5,
      deep(sides[1], 2.3),
    );
    board(
      group,
      panel((ctx) => {
        heading(ctx, "HI, I'M RAWDA");
        ctx.font = `600 64px ${body}`;
        wrap(
          ctx,
          "This is my work outside the flat screen. The apps are on phones, the websites are on laptops, the packaging is something you can walk around and the 3D models are standing in front of you.",
          0,
          280,
          1380,
          92,
        );
      }),
      3.7,
      2.64,
      face(hubFrame, Math.PI, hubRadius + 0.1, 2.3),
    );

    const ring = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 2.4),
      keep(new THREE.MeshBasicMaterial({ map: ringTexture, toneMapped: false, opacity: 0.35, ...soft })),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.012;
    group.add(ring);
    return built;
  };

  const lanes = (kit, angle, wing) => {
    const frame = laneFrames[wing];
    const { radius, reach } = halls[wing];
    const from = Math.sqrt(hubRadius * hubRadius - lane * lane) - 0.05;
    const to = reach - Math.sqrt(radius * radius - lane * lane) + 0.05;
    const length = to - from;
    const middle = (from + to) / 2;
    const tint = roomLooks[wing].wall;
    [-1, 1].forEach((side) => {
      const spot = frame.move(middle, side * lane);
      kit.add("baked", new THREE.PlaneGeometry(length, doorHeight, 10, 14), matrix(spot.x, doorHeight / 2, spot.z, -angle - (side * Math.PI) / 2), tint, { top: 0.5, low: 0.3, height: doorHeight });
      [0.02, doorHeight - 0.03].forEach((y) => {
        const edge = frame.move(middle, side * (lane - 0.025), y);
        kit.add("glow", new THREE.BoxGeometry(0.02, 0.016, length), matrix(edge.x, edge.y, edge.z, -angle), roomLooks[wing].strip);
      });
      solid(new THREE.BoxGeometry(0.1, doorHeight, length), spot.x, doorHeight / 2, spot.z, -angle);
      [from + 0.02, to - 0.02].forEach((u) => {
        const jamb = frame.move(u, side * (lane - 0.03), doorHeight / 2);
        kit.add("satin", new THREE.BoxGeometry(0.09, doorHeight, 0.12), matrix(jamb.x, jamb.y, jamb.z, -angle), metals.brass);
      });
    });
    const roof = frame.move(middle, 0, doorHeight);
    kit.add("baked", new THREE.PlaneGeometry(lane * 2, length, 8, 8), matrix(roof.x, roof.y, roof.z, -angle, Math.PI / 2), tone.night);
    const ground = frame.move(middle, 0);
    kit.add("floor", new THREE.PlaneGeometry(lane * 2, length, 8, 8), matrix(ground.x, 0.001, ground.z, -angle, -Math.PI / 2), tone.cocoa);
    [from + 0.02, to - 0.02].forEach((u) => {
      const top = frame.move(u, 0, doorHeight - 0.05);
      kit.add("satin", new THREE.BoxGeometry(lane * 2, 0.1, 0.12), matrix(top.x, top.y, top.z, -angle), metals.brass);
    });
  };

  const addCone = (group, spot, { top, light, size, beam }) => {
    const tint = new THREE.Color(light).lerp(new THREE.Color("#fff4f2"), 0.05);
    const cone = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, size * 1.02, beam, 48, 1, true),
      keep(
        new THREE.ShaderMaterial({
          uniforms: { tint: { value: tint }, power: { value: 0.4 } },
          ...coneShader,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          ...soft,
        }),
      ),
    );
    cone.position.set(spot.x, top + beam / 2, spot.z);
    cone.renderOrder = 4;
    const pool = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 2.6),
      keep(new THREE.MeshBasicMaterial({ map: glowTexture, color: light, opacity: 0.3, blending: THREE.AdditiveBlending, toneMapped: false, ...soft })),
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(spot.x, 0.014, spot.z);
    pool.renderOrder = 2;
    group.add(cone, pool);
    return cone.material.uniforms.power;
  };

  const hall = (wing) => {
    const frame = hallFrames[wing];
    const { radius, height } = halls[wing];
    const look = roomLooks[wing];
    const list = wings[wing].works;
    const gap = Math.asin(lane / radius);
    const wash = { ...look.wash, height };
    const lamps = roomLamps(wing, list);
    const kit = createKit({ ambient: look.ambient, level: look.level, lights: lamps });
    const plan = roomPlan(wing);
    wall(kit, frame, radius, -Math.PI + gap, Math.PI - gap, height, look.wall, wash, plan.gaps);
    kit.add("baked", arcWall(frame, radius, Math.PI - gap, Math.PI + gap, doorHeight, height), null, look.wall, wash);

    const cove = radius - 0.75;
    kit.add("baked", sector(frame, cove, radius, 0, full, height - 0.02, -1), null, look.roof, { top: 0.25, low: 0, height });
    kit.add("baked", arcWall(frame, cove, 0, full, height - 0.02, height + 0.35), null, look.roof, { top: 0.6, low: 0, height: height + 0.3 });
    kit.add("baked", sector(frame, 0, cove, 0, full, height + 0.35, -1), null, look.roof, { top: 0.16, low: 0, height });
    kit.add("glow", ringStrip(frame, cove - 0.05, height + 0.02, 0.02), null, look.strip);
    kit.add("glow", ringStrip(frame, radius - 0.03, height - 0.07, 0.014), null, look.strip);
    kit.add("satin", strip(frame, radius - 0.02, -Math.PI + gap, Math.PI - gap, 0.05, 0.045), null, look.trim);
    lamps
      .filter((lamp) => lamp.cone)
      .forEach((lamp) => {
        const pose = new THREE.Object3D();
        pose.position.copy(lamp.pos).setY(height + 0.1);
        pose.lookAt(lamp.aim);
        pose.updateMatrix();
        kit.add("satin", new THREE.CylinderGeometry(0.055, 0.055, 0.2, 18), pose.matrix.clone().multiply(matrix(0, 0, 0, 0, Math.PI / 2)), metals.night);
        kit.add("glow", new THREE.CircleGeometry(0.042, 18), pose.matrix.clone().multiply(matrix(0, 0, 0.104)), "#fff9f5");
        kit.add("satin", new THREE.CylinderGeometry(0.01, 0.01, 0.3, 8), matrix(lamp.pos.x, height + 0.22, lamp.pos.z), metals.night);
      });

    const cols = 2;
    const cell = { w: 832, h: 208 };
    const rows = Math.ceil(list.length / cols);
    const plates = [];
    const atlas = writing(cell.w * cols, cell.h * rows, (ctx) => {
      list.forEach((work, i) => {
        const x = (i % cols) * cell.w;
        const y = Math.floor(i / cols) * cell.h;
        ctx.fillStyle = "#f8e6ed";
        ctx.fillRect(x, y, cell.w, cell.h);
        ctx.fillStyle = colors.bg;
        ctx.font = `400 78px ${display}`;
        ctx.fillText(work.title.toUpperCase(), x + 40, y + 108, cell.w - 80);
        ctx.fillStyle = colors.smoothie;
        ctx.font = `600 38px ${body}`;
        const count = work.images.length;
        ctx.fillText(work.model ? "3D model" : `${count} ${count > 1 ? "pictures" : "picture"}`, x + 42, y + 166, cell.w - 84);
      });
    });

    const add = (i, spec) => {
      const work = list[i];
      const base = face(frame, spec.phi, spec.r, spec.y);
      const hit = new THREE.Mesh(new THREE.BoxGeometry(spec.w, spec.h, spec.d), unseen);
      hit.applyMatrix4(base);
      museum.add(hit);
      const ground = frame.at(spec.phi, spec.ringAt || spec.r);
      hit.userData = { work, ground, ring: spec.ring, size: 1, wing };
      arts.push(hit);

      let spot = spec.plaque;
      if (spec.post) {
        const stand = face(frame, spec.phi, spec.post).multiply(matrix(spec.side, 0, 0, -spec.side * 0.16));
        const foot = new THREE.Vector3().setFromMatrixPosition(stand);
        kit.add("satin", new THREE.CylinderGeometry(0.014, 0.014, 0.92, 12), at(stand, 0, 0.46, -0.02), metals.brass);
        kit.add("satin", new THREE.CylinderGeometry(0.15, 0.16, 0.02, 36), at(stand, 0, 0.01, -0.02), metals.brass);
        kit.mark(foot.x, foot.z, 0.14);
        addBlocker(foot.x, foot.z, 0.12);
        spot = at(stand, 0, 0.98, 0, 0, -0.55);
      } else if (spec.leg) {
        const foot = new THREE.Vector3().setFromMatrixPosition(spot);
        kit.add("satin", new THREE.CylinderGeometry(0.014, 0.014, spec.leg, 12), matrix(foot.x, spec.leg / 2, foot.z), metals.brass);
        kit.add("satin", new THREE.CylinderGeometry(0.14, 0.15, 0.02, 36), matrix(foot.x, 0.01, foot.z), metals.brass);
      }
      const w = 0.6;
      const h = w / 4;
      kit.add("satin", slab(w + 0.024, h + 0.024, 0.014, 0.012), at(spot, 0, 0, 0), metals.brass);
      const plate = new THREE.PlaneGeometry(w, h);
      const { uv } = plate.attributes;
      const col = i % cols;
      const row = Math.floor(i / cols);
      for (let j = 0; j < uv.count; j++) uv.setXY(j, (col + uv.getX(j)) / cols, 1 - (row + 1 - uv.getY(j)) / rows);
      plates.push(prepare(plate, at(spot, 0, 0, 0.009)));
      return work;
    };

    const lights = [];
    furnish(wing, kit, list, (i, spec) => {
      const work = add(i, spec);
      if (work.model) lights.push({ work, spec, hit: arts[arts.length - 1] });
      if (spec.seat) cabin = { work, ...createCockpit({ seat: spec.seat, image: work.images[0], materials, keep, writing, calm }) };
      return work;
    });
    kit.add("floor", sector(frame, 0, radius + 1.1, 0, full, 0), null, look.ground);

    const built = finish(kit, loads[wing]);
    const { group } = built;
    if (cabin && cabin.work.wing === wing) {
      group.add(cabin.group);
      loads[wing].push(cabin);
    }
    const labels = new THREE.Mesh(mergeGeometries(plates), keep(new THREE.MeshBasicMaterial({ map: atlas, toneMapped: false })));
    group.add(labels);

    lights.forEach(({ work, spec, hit }) => {
      const spot = frame.at(spec.phi, spec.r);
      const turn = new THREE.Group();
      turn.position.set(spot.x, spec.top, spot.z);
      turn.rotation.y = -frame.angle - spec.phi + (work.slug === "exhibition-booth" ? Math.PI / 2 : 0);
      group.add(turn);
      const shade = new THREE.Mesh(new THREE.PlaneGeometry(spec.size * 2, spec.size * 2), materials.shadow);
      shade.rotation.x = -Math.PI / 2;
      shade.position.set(spot.x, spec.top + 0.006, spot.z);
      shade.renderOrder = 2;
      group.add(shade);
      Object.assign(hit.userData, { turn, model: true, fit: spec.size / 0.58, power: addCone(group, spot, spec) });
      hit.userData.source = work.model;
      tables.push(hit.userData);
    });

    const inside = board(
      group,
      writing(1800, 240, (ctx, w, h) => {
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = wing === 0 || wing === 2 ? tone.wine : colors.sorbet;
        ctx.font = `400 190px ${display}`;
        ctx.fillText(wings[wing].name.toUpperCase(), w / 2, h / 2 + 10, w - 30);
      }),
      3.6,
      0.48,
      face(frame, 0, radius - 0.14, wing === 0 ? 4.55 : height - 0.72),
    );
    inside.userData.sign = true;
    const turnBack = board(
      group,
      writing(1200, 160, (ctx, w, h) => {
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = wing === 0 || wing === 2 ? tone.wine : colors.sorbet;
        ctx.font = `400 110px ${display}`;
        ctx.fillText("WELCOME HALL", w / 2, h / 2 + 6);
      }),
      2.1,
      0.28,
      face(frame, Math.PI, radius - 0.3, doorHeight + 0.42),
    );
    turnBack.userData.sign = true;

    const entry = Math.PI - frame.angle + Math.PI;
    curved(frame.x, frame.z, radius, height, entry + gap, full - gap * 2);
    curved(frame.x, frame.z, radius, height - doorHeight, entry - gap, gap * 2, doorHeight);
    return built;
  };

  const places = [hall(0), hall(1), hall(2), hall(3)];
  const center = hub();
  wings.forEach((wing) =>
    board(
      center.group,
      writing(1500, 230, (ctx, w, h) => {
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = colors.cream;
        ctx.font = `400 180px ${display}`;
        ctx.fillText(wing.name.toUpperCase(), w / 2, h / 2 + 10, w - 20);
      }),
      3.1,
      0.475,
      face(hubFrame, wingAngles[wing.wing], hubRadius - 0.28, doorHeight + 0.55),
    ),
  );
  wingAngles.forEach((angle, i) => {
    const next = i === 3 ? wingAngles[0] + full : wingAngles[i + 1];
    curved(0, 0, hubRadius, hubHeight, Math.PI - next + hubGap, next - angle - hubGap * 2);
    curved(0, 0, hubRadius, hubHeight - doorHeight, Math.PI - angle - hubGap, hubGap * 2, doorHeight);
  });

  const floor = new THREE.Mesh(new THREE.CircleGeometry(34, 24), unseen);
  floor.rotation.x = -Math.PI / 2;
  museum.add(floor);

  const orbit = createOrbit({ calm, keep });
  scene.add(orbit.group);

  let here;
  const visit = (place) => {
    if (here === place) return;
    here = place;
    places.forEach((item, i) => {
      item.group.visible = place === null || i === place || i === (place + 2) % 4;
      if (item.mirror) item.mirror.visible = i === place;
    });
    if (center.mirror) center.mirror.visible = place === null;
  };
  visit(null);

  let alive = true;
  const pending = new Map();
  const picture = ({ src, material }) => {
    if (!pending.has(src)) {
      pending.set(
        src,
        loadImage(src, max).then((canvas) => {
          if (!canvas || !alive) return null;
          const texture = keep(toTexture(canvas));
          upload(texture);
          return texture;
        }),
      );
    }
    return pending.get(src).then((texture) => {
      if (!texture || !alive) return;
      material.map = texture;
      material.color.set(material.emissive ? "#2c2c2c" : "#ffffff");
      if (material.emissive) {
        material.emissiveMap = texture;
        material.emissive.setScalar(material.transparent ? 1 : 1.35);
      }
      material.opacity = 1;
      material.needsUpdate = true;
    });
  };

  const fill = { drone: 2.2, robot: 0.6, "glass-perfume": 0.2 };
  const placeModel = (table, model) => {
    model.traverse((node) => {
      if (!node.isMesh) return;
      if (node.material.isMeshPhysicalMaterial && !node.material.userData.shine) {
        const old = node.material;
        node.material = new THREE.MeshStandardMaterial({
          color: old.color,
          map: old.map,
          normalMap: old.normalMap,
          roughnessMap: old.roughnessMap,
          roughness: old.roughness,
          metalness: old.metalness,
          transparent: old.transparent,
          opacity: old.opacity,
          side: old.side,
        });
        old.dispose();
      }
      [node.material].flat().forEach((material) => {
        keep(material);
        const { shine } = material.userData;
        material.envMap = shine ? studioTexture : scene.environment;
        material.envMapIntensity = shine || fill[table.work.slug] || 0.42;
        if (material.map) keep(material.map);
      });
    });
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const scale = table.fit * Math.min(0.98 / Math.max(size.x, size.z), 1.05 / size.y);
    model.scale.setScalar(scale);
    const middle = box.getCenter(new THREE.Vector3());
    model.position.set(-middle.x * scale, -box.min.y * scale + 0.01, -middle.z * scale);
    table.turn.add(model);
  };

  const loadArt = async (onReady) => {
    await orbit.load();
    if (!alive) return;
    onReady();
    const loader = new GLTFLoader();
    const jobs = [
      ...loads.flat().map((item) => () => (item.load ? item.load() : picture(item))),
      ...tables.map((table) => async () => {
        const gltf = await loader.loadAsync(table.source).catch(() => null);
        if (gltf && alive) placeModel(table, gltf.scene);
      }),
    ];
    const worker = async () => {
      while (jobs.length && alive) await jobs.shift()();
    };
    await Promise.all([worker(), worker()]);
  };

  const write = () => {
    texts.forEach((draw) => draw());
    orbit.write();
  };
  write();

  const introLength = orbit.length;
  const stage = (t) => {
    orbit.stage(t);
    museum.visible = !orbit.hides(t);
  };
  stage(introLength);

  let active = null;
  const update = (time) => {
    cabin.update(time);
    tables.forEach((table) => {
      if (!calm) table.turn.rotation.y += time * 0.28;
      table.turn.scale.setScalar(table.turn.scale.x + (table.size - table.turn.scale.x) * 0.15);
      table.power.value += ((table.size > 1 ? 0.52 : 0.4) - table.power.value) * 0.12;
    });
    const want = active ? 1 : 0;
    focusRing.material.opacity += (want * 0.95 - focusRing.material.opacity) * 0.18;
    focusGlow.material.opacity += (want * 0.8 - focusGlow.material.opacity) * 0.18;
    focus.visible = focusRing.material.opacity > 0.01;
  };

  const hover = (index) => {
    active = null;
    arts.forEach((art) => {
      const on = art.userData.work.index === index;
      art.userData.size = on ? 1.06 : 1;
      if (!on) return;
      active = art.userData;
      focus.position.copy(active.ground).setY(0);
      focusRing.scale.setScalar(active.ring);
    });
  };

  const pickArt = (hit) => (arts.includes(hit.object) ? hit.object.userData.work : undefined);

  const dispose = () => {
    alive = false;
    scene.traverse((node) => {
      if (node.geometry) node.geometry.dispose();
    });
    disposables.forEach((thing) => thing.dispose && thing.dispose());
  };

  return {
    scene,
    museum,
    floor,
    solids,
    arts,
    cabin,
    introLength,
    loadArt,
    write,
    stage,
    startStage: orbit.start,
    visit,
    update,
    hover,
    pickArt,
    dispose,
  };
}
