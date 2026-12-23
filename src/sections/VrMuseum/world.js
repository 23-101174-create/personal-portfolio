import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { addBlocker, blockers, doorHeight, hallFrames, halls, hubFrame, hubHeight, hubRadius, lane, laneFrames, wingAngles } from "./plan";
import { arcWall, cheek, createKit, matrix, prepare, ringStrip, sector, strip } from "./bake";
import { at, metals, slab } from "./devices";
import { face, furnish, roomLamps, roomLooks, roomPlan, tone, wall } from "./rooms";
import { createCockpit } from "./cockpit";
import { createBorder, createCircle, drawFeet, runners, viewMarks } from "./floor";
import { createGateway } from "./gateway";
import { createPortals } from "./portals";
import { createReveal, starGeometry } from "./reveal";
import { wings } from "./exhibit";
import {
  body,
  colors,
  display,
  glowTexture,
  loadImage,
  makeCanvas,
  plasterTexture,
  shadowTexture,
  studioTexture,
  toTexture,
  wrap,
} from "./paint";

const full = Math.PI * 2;
const hubGap = Math.asin(lane / hubRadius);
const hubLook = { wall: tone.cocoa, ground: tone.cocoa, roof: tone.night, wash: { top: 0.7, low: 0.26, height: hubHeight } };
const glowTone = "#ffd3e4";
const rings = [4.7, 3.9, 3.1, 2.3];
const start = "vec2(0.0, -6.4)";

const dawn = (material, reach) => {
  if (Object.prototype.hasOwnProperty.call(material, "onBeforeCompile") || !(material.isMeshBasicMaterial || material.isMeshStandardMaterial)) return;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.reach = reach;
    shader.vertexShader = `varying float vFar;\n${shader.vertexShader.replace(
      "#include <project_vertex>",
      `#include <project_vertex>\nvFar = distance((modelMatrix * vec4(transformed, 1.0)).xz, ${start});`,
    )}`;
    shader.fragmentShader = `uniform float reach;\nvarying float vFar;\n${shader.fragmentShader.replace(
      "#include <dithering_fragment>",
      "#include <dithering_fragment>\ngl_FragColor.rgb *= smoothstep(vFar - 0.4, vFar + 3.6, reach);",
    )}`;
  };
};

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
    poster: keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 })),
    metal: keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.85 })),
    gloss: keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, metalness: 0.3 })),
    glow: keep(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })),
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
    const { group, screens, murals } = kit.build(materials);
    group.traverse((node) => {
      node.matrixAutoUpdate = false;
    });
    murals.forEach(({ w, h, place, draw }) => {
      const wide = max > 700 ? 1280 : 768;
      const mesh = board(group, writing(wide, Math.round((wide * h) / w), draw), w, h, place);
      mesh.matrixAutoUpdate = false;
    });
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
    return { group };
  };

  const reveal = createReveal({ calm, keep });
  museum.add(reveal.group);
  const gateway = createGateway({ works: wings.flatMap((wing) => wing.works), calm, keep, max, upload });
  museum.add(gateway.mesh);

  const dimensional = (text, size, depth = 0.12, ink = colors.cream, side = tone.wine) => {
    const ctx = makeCanvas(8, 8).getContext("2d");
    ctx.font = `400 100px ${display}`;
    const wide = (Math.max(1.5, ctx.measureText(text).width / 100 + 0.12) * size) / 0.9;
    const high = (size * 1.3) / 0.9;
    const texture = writing(Math.min(2048, Math.round(wide * 420)), Math.round((Math.min(2048, wide * 420) * high) / wide), (pen, w, h) => {
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      pen.fillStyle = "#ffffff";
      pen.font = `400 ${(size / 0.9 / high) * h}px ${display}`;
      pen.fillText(text, w / 2, h * 0.54, w * 0.98);
    });
    const steps = 9;
    const list = [];
    for (let i = 0; i < steps; i++) {
      const plane = prepare(new THREE.PlaneGeometry(wide, high), matrix(0, 0, (depth * i) / (steps - 1)));
      const shade = new THREE.Color(i === steps - 1 ? ink : side);
      const values = [];
      for (let j = 0; j < plane.attributes.position.count; j++) values.push(shade.r, shade.g, shade.b);
      plane.setAttribute("color", new THREE.Float32BufferAttribute(values, 3));
      list.push(plane);
    }
    return new THREE.Mesh(
      mergeGeometries(list),
      keep(new THREE.MeshBasicMaterial({ map: texture, vertexColors: true, alphaTest: 0.5, alphaToCoverage: true, toneMapped: false })),
    );
  };

  const views = [];
  const border = createBorder(reveal.reach);
  keep(border.material);
  border.updateMatrix();
  museum.add(border);
  const circle = createCircle();
  keep(circle.material);
  museum.add(circle);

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

    const tier = (r0, r1, half, y0, y1, color, wash = null) => {
      kit.add("baked", sector(hubFrame, r0, r1, -half, half, y1), null, color);
      kit.add("baked", arcWall(hubFrame, r0, -half, half, y0, y1), null, color, wash);
      [-1, 1].forEach((side) => kit.add("baked", cheek(hubFrame, side * half, r0, r1, y0, y1, side), null, color));
    };
    tier(5.98, 7.34, 0.375, 0, 0.14, tone.night);
    tier(6.14, 7.34, 0.362, 0.14, 1.06, "#8b2742", { top: 0.3, low: 0.3, height: 1.06 });
    tier(6.02, 7.34, 0.37, 1.06, 1.16, tone.milkshake);
    kit.add("baked", sector(hubFrame, 6.02, 6.2, -0.37, 0.37, 1.06, -1), null, tone.night);
    kit.add("glow", strip(hubFrame, 6.1, -0.355, 0.355, 1.05, 0.01), null, "#ffc4dd");

    const crest = face(hubFrame, 0, hubRadius - 0.36, 3.75);
    [
      [3.5, 0, "#8f2a46"],
      [2.8, 0.09, "#a5385a"],
    ].forEach(([size, z, color]) => kit.add("poster", starGeometry(size, 0.1), at(crest, 0, 0, z), color));
    [
      [3.6, 6.72, tone.wine],
      [3.05, 6.6, tone.milkshake],
      [2.3, 6.5, colors.cream],
    ].forEach(([size, y, color], i) => kit.add(i === 2 ? "glow" : "poster", starGeometry(size, 0.09), matrix(0, y, 0, 0, Math.PI / 2), color));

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

    const inner = rings[rings.length - 1] - 0.35;
    const steps = [hubRadius + 0.3, ...rings.map((r) => r - 0.12), inner];
    steps.slice(0, -1).forEach((r, i) => {
      const y = hubHeight + i * 0.16;
      kit.add("baked", sector(hubFrame, Math.max(steps[i + 1], 0.01), r, 0, full, y, -1), null, i % 2 ? tone.cocoa : hubLook.roof, null);
      kit.add("baked", arcWall(hubFrame, steps[i + 1], 0, full, y, y + 0.16), null, tone.milkshake, { top: 0.6, low: 0, height: y + 0.1 });
    });
    kit.add("baked", sector(hubFrame, 0, inner, 0, full, hubHeight + 0.8, -1), null, tone.sorbet, { top: 0.6, low: 0, height: 7 });
    rings.forEach((r, i) => kit.add("glow", ringStrip(hubFrame, r, hubHeight + i * 0.16 - 0.03, 0.02), null, glowTone));
    kit.add("floor", sector(hubFrame, 0, hubRadius + 0.7, 0, full, 0), null, hubLook.ground);
    runners(kit, "#653a39");

    wingAngles.forEach((angle, wing) => lanes(kit, angle, wing));

    const built = finish(kit, loads[4]);
    const { group } = built;

    const halo = board(group, glowTexture, 7, 4.4, face(hubFrame, 0, hubRadius - 0.62, 2.1));
    halo.material.color.set("#e79fc1");
    halo.material.opacity = 0.4;
    halo.material.blending = THREE.AdditiveBlending;
    halo.renderOrder = 1;

    const line = dimensional("BEYOND THE FRAME", 0.34, 0.07);
    line.applyMatrix4(face(hubFrame, 0, hubRadius - 0.66, 2.86));
    group.add(line);

    const guides = [
      [
        -0.183,
        (ctx, middle) => {
          ctx.save();
          ctx.translate(150, middle);
          ctx.scale(0.98, 0.98);
          ctx.translate(-256, -331);
          drawFeet(ctx);
          ctx.restore();
        },
        ["POINT AT THE FLOOR AND", "PRESS THE TRIGGER TO MOVE"],
      ],
      [
        0.183,
        (ctx, middle) => {
          ctx.textAlign = "center";
          ctx.font = `400 250px ${display}`;
          ctx.fillText("B", 150, middle + 102);
          ctx.textAlign = "left";
        },
        ["PRESS B TO", "SUMMON THE MENU"],
      ],
    ];
    guides.forEach(([phi, icon, lines]) =>
      board(
        group,
        writing(1280, 400, (ctx, w, h) => {
          ctx.fillStyle = colors.milkshake;
          icon(ctx, h / 2);
          ctx.fillStyle = colors.cream;
          ctx.font = `400 118px ${display}`;
          lines.forEach((text, i) => ctx.fillText(text, 330, h / 2 - 22 + i * 142, w - 340));
        }),
        2.1,
        0.656,
        face(hubFrame, phi, 6.03, 0.6),
      ),
    );

    const deep = (phi, y) => face(hubFrame, phi, hubRadius + 0.28, y);
    const panel = (draw) => writing(1400, 1000, draw);
    const heading = (ctx, text) => {
      ctx.fillStyle = tone.wine;
      ctx.font = `400 190px ${display}`;
      ctx.fillText(text, 0, 180);
      ctx.fillStyle = colors.bg;
    };
    board(
      group,
      panel((ctx) => {
        heading(ctx, "THE ROOMS");
        wings.forEach((wing, i) => {
          ctx.font = `400 124px ${display}`;
          ctx.fillText(wing.name.toUpperCase(), 0, 400 + i * 172);
          ctx.font = `600 64px ${body}`;
          ctx.textAlign = "right";
          ctx.fillText(`${wing.works.length} pieces`, 1390, 392 + i * 172);
          ctx.textAlign = "left";
        });
      }),
      4.1,
      2.93,
      deep(sides[0], 2.25),
    );
    board(
      group,
      panel((ctx) => {
        heading(ctx, "HOW TO MOVE");
        ctx.font = `600 58px ${body}`;
        [
          "Left stick to walk, right stick to turn",
          "Point at the floor and press the trigger to walk there",
          "Point at a piece and press the trigger to open it",
          "Press B to bring the menu in front of you",
          "On a computer: W A S D or click the floor to walk, drag to look around",
        ].reduce((y, line) => wrap(ctx, line, 0, y, 1380, 70) + 34, 310);
      }),
      4.1,
      2.93,
      deep(sides[1], 2.25),
    );
    board(
      group,
      panel((ctx) => {
        heading(ctx, "HI, I'M RAWDA");
        ctx.font = `600 78px ${body}`;
        wrap(
          ctx,
          "This is my work outside the flat screen. The apps are on phones, the websites are on laptops, the packaging is something you can walk around and the 3D models are standing in front of you.",
          0,
          330,
          1380,
          108,
        );
      }),
      4.1,
      2.93,
      face(hubFrame, Math.PI, hubRadius + 0.1, 2.3),
    );

    wings.forEach((wing) => {
      const angle = wingAngles[wing.wing];
      const spot = hubFrame.at(angle, 4.55);
      const mark = board(
        group,
        writing(1024, 300, (ctx, w) => {
          ctx.textAlign = "center";
          ctx.fillStyle = colors.sorbet;
          ctx.font = `400 116px ${display}`;
          ctx.fillText(wing.name.toUpperCase(), w / 2, 260, w - 20);
          ctx.beginPath();
          ctx.moveTo(w / 2, 20);
          ctx.lineTo(w / 2 + 62, 84);
          ctx.lineTo(w / 2 - 62, 84);
          ctx.closePath();
          ctx.fill();
        }),
        1.9,
        0.557,
        matrix(spot.x, 0.012, spot.z, -angle, -Math.PI / 2),
      );
      mark.material.opacity = 0.75;
    });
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
    kit.add("poster", strip(frame, radius - 0.02, -Math.PI + gap, Math.PI - gap, 0.05, 0.045), null, look.ground);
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
    const cell = max > 700 ? { w: 1280, h: 320 } : { w: 832, h: 208 };
    const rows = Math.ceil(list.length / cols);
    const plates = [];
    const atlas = writing(cell.w * cols, cell.h * rows, (ctx) => {
      list.forEach((work, i) => {
        ctx.save();
        ctx.translate((i % cols) * cell.w, Math.floor(i / cols) * cell.h);
        ctx.scale(cell.w / 1280, cell.h / 320);
        ctx.fillStyle = "#fbeaf1";
        ctx.fillRect(0, 0, 1280, 320);
        ctx.fillStyle = tone.wine;
        ctx.fillRect(0, 0, 26, 320);
        const title = work.title.toUpperCase();
        ctx.fillStyle = "#1f0f10";
        ctx.font = `400 152px ${display}`;
        const size = Math.max(100, Math.min(152, (152 * 1160) / ctx.measureText(title).width));
        ctx.font = `400 ${size}px ${display}`;
        ctx.fillText(title, 72, 122 + size * 0.4, 1170);
        const count = work.images.length;
        ctx.fillStyle = tone.wine;
        ctx.font = `700 58px ${body}`;
        ctx.fillText(work.model ? "3D model" : `${count} ${count > 1 ? "pictures" : "picture"}`, 76, 268);
        ctx.beginPath();
        ctx.roundRect(1030, 218, 196, 68, 34);
        ctx.fill();
        ctx.fillStyle = "#fbeaf1";
        ctx.font = `700 40px ${body}`;
        ctx.textAlign = "center";
        ctx.fillText("Open", 1128, 266);
        ctx.restore();
      });
    });

    const add = (i, spec) => {
      const work = list[i];
      const base = face(frame, spec.phi, spec.r, spec.y);
      const hit = new THREE.Mesh(new THREE.BoxGeometry(spec.w, spec.h, spec.d), unseen);
      hit.applyMatrix4(base);
      museum.add(hit);
      hit.userData = { work, size: 1, wing };
      views.push({ work, wing, spot: frame.at(spec.phi, spec.stand), turn: -frame.angle - spec.phi });
      arts.push(hit);

      let spot = spec.plaque;
      if (spec.post) {
        const stand = face(frame, spec.phi, spec.post).multiply(matrix(spec.side, 0, 0, -spec.side * 0.16));
        const foot = new THREE.Vector3().setFromMatrixPosition(stand);
        kit.add("satin", new THREE.CylinderGeometry(0.022, 0.022, 0.94, 16), at(stand, 0, 0.47, -0.03), metals.brass);
        kit.add("satin", new THREE.CylinderGeometry(0.2, 0.21, 0.024, 40), at(stand, 0, 0.012, -0.03), metals.brass);
        kit.mark(foot.x, foot.z, 0.18);
        addBlocker(foot.x, foot.z, 0.12);
        spot = at(stand, 0, 1.02, 0);
      } else if (spec.leg) {
        const foot = new THREE.Vector3().setFromMatrixPosition(spot);
        kit.add("satin", new THREE.CylinderGeometry(0.014, 0.014, spec.leg, 12), matrix(foot.x, spec.leg / 2, foot.z), metals.brass);
        kit.add("satin", new THREE.CylinderGeometry(0.14, 0.15, 0.02, 36), matrix(foot.x, 0.01, foot.z), metals.brass);
      }
      const w = spec.post ? 1.34 : 1.12;
      const h = w / 4;
      spot = at(spot, 0, 0, 0, 0, -0.5);
      kit.add("satin", slab(w + 0.05, h + 0.05, 0.03, 0.02), at(spot, 0, 0, -0.008), tone.night);
      const plate = new THREE.PlaneGeometry(w, h);
      const { uv } = plate.attributes;
      const col = i % cols;
      const row = Math.floor(i / cols);
      for (let j = 0; j < uv.count; j++) uv.setXY(j, (col + uv.getX(j)) / cols, 1 - (row + 1 - uv.getY(j)) / rows);
      plates.push(prepare(plate, at(spot, 0, 0, 0.009)));
      const tag = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), unseen);
      tag.applyMatrix4(spot);
      tag.userData = hit.userData;
      museum.add(tag);
      arts.push(tag);
      Object.assign(hit.userData, { main: hit, sign: at(spot, 0, 0, -0.016).scale(new THREE.Vector3(w + 0.11, h + 0.11, 1)) });
      return work;
    };

    const lights = [];
    furnish(wing, kit, list, (i, spec) => {
      const work = add(i, spec);
      if (work.model) lights.push({ work, spec, hit: arts[arts.length - 1].userData.main });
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
    group.add(viewMarks(views.filter((view) => view.wing === wing), colors.milkshake));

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

  const lit = new THREE.Mesh(
    slab(1, 1, 0.012, 0.03),
    keep(new THREE.MeshBasicMaterial({ color: colors.milkshake, toneMapped: false, opacity: 0, ...soft })),
  );
  lit.matrixAutoUpdate = false;
  museum.add(lit);

  const places = [hall(0), hall(1), hall(2), hall(3)];
  const center = hub();
  const portals = createPortals({
    keep,
    calm,
    names: wings.map((wing) => wing.name.toUpperCase()),
    title: (text) => dimensional(text, 0.56, 0.16),
  });
  center.group.add(portals.group);
  wingAngles.forEach((angle, i) => {
    const next = i === 3 ? wingAngles[0] + full : wingAngles[i + 1];
    curved(0, 0, hubRadius, hubHeight, Math.PI - next + hubGap, next - angle - hubGap * 2);
    curved(0, 0, hubRadius, hubHeight - doorHeight, Math.PI - angle - hubGap, hubGap * 2, doorHeight);
  });

  const floor = new THREE.Mesh(new THREE.CircleGeometry(34, 24), unseen);
  floor.rotation.x = -Math.PI / 2;
  museum.add(floor);

  let here;
  const visit = (place) => {
    if (here === place) return;
    here = place;
    places.forEach((item, i) => {
      item.group.visible = place === null || i === place || i === (place + 2) % 4;
    });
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
        dawn(material, reveal.reach);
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
    await gateway.load();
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
  };
  write();

  museum.traverse(({ material }) => material && dawn(material, reveal.reach));

  const introLength = gateway.lead + reveal.length;
  let opening = false;
  const stage = (t, fit) => {
    opening = t < introLength;
    const after = opening ? Math.max(0, t - gateway.lead) : reveal.length;
    gateway.stage(opening ? t : introLength, fit);
    reveal.stage(after);
    portals.stage(after, reveal.length);
    tables.forEach((table) => {
      if (opening) table.power.value = 0;
    });
  };
  stage(introLength);

  let active = null;
  const update = (time) => {
    cabin.update(time);
    tables.forEach((table) => {
      if (!calm) table.turn.rotation.y += time * 0.28;
      table.turn.scale.setScalar(table.turn.scale.x + (table.size - table.turn.scale.x) * 0.15);
      if (!opening) table.power.value += ((table.size > 1 ? 0.52 : 0.4) - table.power.value) * 0.12;
    });
    lit.material.opacity += ((active ? 1 : 0) - lit.material.opacity) * 0.2;
    lit.visible = lit.material.opacity > 0.01;
  };

  const hover = (index, art) => {
    active = null;
    arts.forEach(({ userData }) => {
      userData.size = userData.work.index === index ? 1.06 : 1;
      if (userData.size > 1 && !active) active = userData;
    });
    if (!active) return;
    lit.matrix.copy((art ? art.userData : active).sign);
    lit.matrixWorldNeedsUpdate = true;
  };

  const viewAt = ({ x, z }) => views.find(({ spot }) => Math.hypot(spot.x - x, spot.z - z) < 0.42) || null;

  const warn = (x, z, on) => {
    const { spot, awake } = border.material.uniforms;
    spot.value.set(x, z);
    awake.value += ((on ? 1 : 0) - awake.value) * 0.1;
    circle.position.x = x;
    circle.position.z = z;
    circle.material.uniforms.shown.value = awake.value;
    circle.visible = awake.value > 0.01;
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
    visit,
    update,
    hover,
    views,
    viewAt,
    warn,
    pickArt,
    dispose,
  };
}
