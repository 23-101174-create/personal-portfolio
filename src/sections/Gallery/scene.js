import * as THREE from "three";

const color = {
  bg: 0x2b1717,
  wall: 0x3a1d20,
  floor: 0x341a1d,
  plinth: 0x4a2428,
  milkshake: 0xf6bad6,
  sorbet: 0xf1d3df,
  cream: 0xf1edc9,
  smoothie: 0x741e31,
};

const trims = [color.milkshake, color.sorbet, color.cream, color.milkshake];
const fov = 46;
const half = Math.tan(THREE.MathUtils.degToRad(fov / 2));
const gap = 6.2;
const side = 4.7;
const turn = 0.42;

const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);

function paint(width, height, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function sign(width, height, texture) {
  return new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false, fog: true }),
  );
}

function archWall(width, height, open, tall) {
  const r = open / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(-r, 0);
  shape.lineTo(-r, tall - r);
  shape.absarc(0, tall - r, r, Math.PI, 0, true);
  shape.lineTo(r, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(width / 2, height);
  shape.lineTo(-width / 2, height);
  shape.lineTo(-width / 2, 0);
  return new THREE.ExtrudeGeometry(shape, { depth: 0.7, bevelEnabled: false, curveSegments: 48 });
}

function archTrim(open, tall, thick) {
  const r = open / 2;
  const R = r + thick;
  const shape = new THREE.Shape();
  shape.moveTo(-R, 0);
  shape.lineTo(-R, tall - r);
  shape.absarc(0, tall - r, R, Math.PI, 0, true);
  shape.lineTo(R, 0);
  shape.lineTo(r, 0);
  shape.lineTo(r, tall - r);
  shape.absarc(0, tall - r, r, 0, Math.PI, false);
  shape.lineTo(-r, 0);
  return new THREE.ExtrudeGeometry(shape, { depth: 0.9, bevelEnabled: false, curveSegments: 48 });
}

const glowTexture = paint(256, 256, (ctx, w, h) => {
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, "rgba(246, 186, 214, 0.55)");
  g.addColorStop(0.5, "rgba(246, 186, 214, 0.16)");
  g.addColorStop(1, "rgba(246, 186, 214, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
});

const shadowTexture = paint(256, 256, (ctx, w, h) => {
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, "rgba(20, 8, 9, 0.7)");
  g.addColorStop(1, "rgba(20, 8, 9, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
});

function headline(lines, label) {
  return paint(2048, 640, (ctx, w) => {
    ctx.textAlign = "center";
    ctx.fillStyle = "#f6bad6";
    ctx.font = "800 40px Archivo";
    ctx.letterSpacing = "8px";
    ctx.fillText(label.toUpperCase(), w / 2, 60);
    ctx.letterSpacing = "0px";
    ctx.font = "400 240px Anton";
    const widest = Math.max(...lines.map((line) => ctx.measureText(line).width));
    const size = Math.min(240, (240 * 1960) / widest);
    lines.forEach((line, i) => {
      ctx.fillStyle = i === lines.length - 1 ? "#f6bad6" : "#f1d3df";
      ctx.font = `400 ${size}px Anton`;
      ctx.fillText(line, w / 2, 110 + size * 0.95 + i * size * 1.02);
    });
  });
}

function roomSign(index, name, count) {
  return paint(2048, 512, (ctx, w) => {
    ctx.textAlign = "center";
    ctx.fillStyle = "#f6bad6";
    ctx.font = "400 120px Yellowtail";
    ctx.fillText(`room ${String(index + 1).padStart(2, "0")}`, w / 2, 130);
    ctx.fillStyle = "#f1d3df";
    ctx.font = "400 250px Anton";
    ctx.fillText(name.toUpperCase(), w / 2, 400);
    ctx.fillStyle = "#f6bad6";
    ctx.font = "800 46px Archivo";
    ctx.letterSpacing = "8px";
    ctx.fillText(`${count} WORKS`, w / 2, 490);
  });
}

function plaque(piece, number) {
  return paint(1024, 256, (ctx) => {
    ctx.fillStyle = "#f1d3df";
    ctx.fillRect(0, 0, 1024, 256);
    ctx.fillStyle = "#2b1717";
    ctx.font = "400 52px Anton";
    ctx.fillText(String(number).padStart(2, "0"), 50, 96);
    ctx.font = "400 76px Anton";
    let title = piece.title.toUpperCase();
    while (ctx.measureText(title).width > 820 && title.length > 4) title = `${title.slice(0, -2)}…`;
    ctx.fillText(title, 150, 110);
    ctx.fillStyle = "#741e31";
    ctx.font = "400 58px Yellowtail";
    ctx.fillText(piece.caption || piece.category, 152, 200);
  });
}

export function createScene(canvas, areas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(color.bg);
  scene.fog = new THREE.Fog(color.bg, 8, 44);

  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 160);
  scene.add(new THREE.HemisphereLight(color.sorbet, color.bg, 1.7));
  const sun = new THREE.DirectionalLight(0xffeef4, 1.1);
  sun.position.set(6, 12, 8);
  scene.add(sun);
  const lamp = new THREE.PointLight(color.milkshake, 22, 22, 1.4);
  scene.add(lamp);

  const wallMaterial = new THREE.MeshStandardMaterial({ color: color.wall, roughness: 0.92 });
  const plinthMaterial = new THREE.MeshStandardMaterial({ color: color.plinth, roughness: 0.85 });
  const panelMaterial = new THREE.MeshStandardMaterial({ color: color.milkshake, roughness: 0.75 });

  const displays = [];
  const flat = (mesh, y) => {
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = y;
    return mesh;
  };

  const entrance = new THREE.Group();
  const entranceWall = new THREE.Mesh(archWall(30, 12, 6.45, 6.825), wallMaterial);
  entranceWall.position.z = -0.7;
  const entranceTrim = new THREE.Mesh(
    archTrim(6, 6.6, 0.45),
    new THREE.MeshStandardMaterial({ color: color.milkshake, roughness: 0.6 }),
  );
  entranceTrim.position.z = -0.8;
  const welcome = sign(17, 5.3, headline(["WELCOME TO MY", "CREATIVE WORLD."], "The Rawda exhibition"));
  welcome.position.set(0, 7 + 5.3 / 2, 0.02);
  entrance.add(entranceWall, entranceTrim, welcome);
  scene.add(entrance);

  const poses = [];
  let z = -12;
  let number = 0;
  areas.forEach((area, a) => {
    const gate = new THREE.Group();
    gate.position.z = z;
    const wall = new THREE.Mesh(archWall(22, 10, 6.78, 6.19), wallMaterial);
    wall.position.z = -0.7;
    const trim = new THREE.Mesh(
      archTrim(6.4, 6, 0.38),
      new THREE.MeshStandardMaterial({ color: trims[a % trims.length], roughness: 0.6 }),
    );
    trim.position.z = -0.8;
    const board = sign(9, 2.25, roomSign(a, area.name, area.pieces.length));
    board.position.set(0, 7.75, 0.02);
    gate.add(wall, trim, board);
    scene.add(gate);
    poses.push({ kind: "gate", area: a, z });

    area.pieces.forEach((piece, i) => {
      number += 1;
      const s = i % 2 === 0 ? -1 : 1;
      const pz = z - 6 - i * gap;
      const scale = Math.min(3.7 / piece.width, 2.8 / piece.height);
      const w = piece.width * scale;
      const h = piece.height * scale;
      const group = new THREE.Group();
      group.position.set(s * side, 0, pz);
      group.rotation.y = -s * turn;

      const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 0.55, 1.5), plinthMaterial);
      plinth.position.y = 0.275;
      const panel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, h + 0.5, 0.24), panelMaterial.clone());
      const cy = 0.55 + 0.08 + (h + 0.5) / 2;
      panel.position.y = cy;
      const art = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: 0xe9a9c6, toneMapped: false, fog: false }),
      );
      art.position.set(0, cy, 0.125);
      const tag = new THREE.Mesh(
        new THREE.PlaneGeometry(1.9, 0.475),
        new THREE.MeshBasicMaterial({ map: plaque(piece, number), toneMapped: false }),
      );
      tag.position.set(0, 0.56, 0.42);
      tag.rotation.x = -Math.PI / 2.6;
      const shadow = flat(
        new THREE.Mesh(
          new THREE.PlaneGeometry(w + 3, 3.2),
          new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false }),
        ),
        0.012,
      );
      const glow = flat(
        new THREE.Mesh(
          new THREE.PlaneGeometry(w + 4, 5),
          new THREE.MeshBasicMaterial({
            map: glowTexture,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
        ),
        0.02,
      );
      glow.position.z = 2.6;
      group.add(shadow, glow, plinth, panel, art, tag);
      scene.add(group);
      group.updateMatrixWorld();

      const center = new THREE.Vector3(0, cy, 0.125).applyMatrix4(group.matrixWorld);
      const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(group.quaternion);
      art.userData.index = displays.length;
      displays.push({ piece, group, art, panel, center, normal, w, h, z: pz, texture: null, loading: false });
      poses.push({ kind: "piece", area: a, display: displays.length - 1 });
    });

    z -= 6 + area.pieces.length * gap + 6;
  });

  const endZ = z;
  const end = new THREE.Group();
  end.position.z = endZ;
  const endWall = new THREE.Mesh(new THREE.BoxGeometry(30, 12, 0.7), wallMaterial);
  endWall.position.set(0, 6, -0.35);
  const endTrim = new THREE.Mesh(
    archTrim(9, 8.6, 0.4),
    new THREE.MeshStandardMaterial({ color: color.milkshake, roughness: 0.6 }),
  );
  endTrim.position.z = -0.75;
  const thanks = sign(13, 4.06, headline(["THANKS FOR EXPLORING", "MY WORLD."], "End of the exhibition"));
  thanks.position.set(0, 5.6, 0.3);
  end.add(endWall, endTrim, thanks);
  scene.add(end);
  poses.push({ kind: "end", z: endZ });

  const length = -endZ + 40;
  const floor = flat(
    new THREE.Mesh(
      new THREE.PlaneGeometry(80, length),
      new THREE.MeshStandardMaterial({ color: color.floor, roughness: 0.95 }),
    ),
    0,
  );
  floor.position.z = -length / 2 + 30;
  const runway = flat(
    new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, length),
      new THREE.MeshStandardMaterial({ color: color.plinth, roughness: 0.9 }),
    ),
    0.005,
  );
  runway.position.z = floor.position.z;
  scene.add(floor, runway);
  poses.unshift({ kind: "entrance", z: 0 });

  let aspect = 1;
  let view = { w: 1, h: 1 };
  const frames = poses.map(() => ({ pos: new THREE.Vector3(), target: new THREE.Vector3(), shift: 0 }));
  const focusFrame = { pos: new THREE.Vector3(), target: new THREE.Vector3() };

  const fitDistance = (w, h, room) => Math.max((h + room) / 2 / half, (w + room) / 2 / (half * aspect));

  const place = () => {
    poses.forEach((pose, i) => {
      const frame = frames[i];
      if (pose.kind === "entrance") {
        const d = Math.max(18, fitDistance(18, 9, 1.2));
        frame.pos.set(0, 3.6, d);
        frame.target.set(0, 5.2, 0);
      } else if (pose.kind === "end") {
        const d = Math.max(15, fitDistance(14, 8, 1.2));
        frame.pos.set(0, 3.4, pose.z + d);
        frame.target.set(0, 5, pose.z);
      } else if (pose.kind === "gate") {
        const d = Math.max(10, fitDistance(9.5, 4, 1));
        frame.pos.set(0, 2.6, pose.z + d);
        frame.target.set(0, 5.2, pose.z);
      } else {
        const display = displays[pose.display];
        const d = fitDistance(display.w, display.h, 1.4) * 1.3;
        frame.target.copy(display.center);
        frame.pos.copy(display.center).addScaledVector(display.normal, d);
        frame.pos.x = THREE.MathUtils.clamp(frame.pos.x, -2.6, 2.6);
        frame.pos.y = 2;
        frame.shift = aspect > 1.2 ? 0.12 : 0;
      }
    });
  };

  const resize = (width, height) => {
    aspect = width / height;
    view = { w: width, h: height };
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    place();
  };

  const loadNear = () => {
    displays.forEach((display) => {
      const far = Math.abs(display.z - camera.position.z);
      if (far < 34 && !display.texture && !display.loading) {
        display.loading = true;
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          const max = 1400;
          const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
          const c = document.createElement("canvas");
          c.width = Math.round(img.naturalWidth * k);
          c.height = Math.round(img.naturalHeight * k);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          const texture = new THREE.CanvasTexture(c);
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
          display.texture = texture;
          display.loading = false;
          display.art.material.map = texture;
          display.art.material.color.set(0xffffff);
          display.art.material.needsUpdate = true;
          state.dirty = true;
        };
        img.src = display.piece.src;
      } else if (far > 70 && display.texture) {
        display.texture.dispose();
        display.texture = null;
        display.art.material.map = null;
        display.art.material.color.set(0xe9a9c6);
        display.art.material.needsUpdate = true;
      }
    });
  };

  const state = { dirty: true };
  const lit = new THREE.Color(color.sorbet);
  const plain = new THREE.Color(color.milkshake);
  const look = new THREE.Vector3();
  const pos = new THREE.Vector3();

  const render = ({ t, focus, blend, hover, sway }) => {
    const last = poses.length - 1;
    const at = THREE.MathUtils.clamp(t, 0, 1) * last;
    const i = Math.min(Math.floor(at), last - 1);
    const f = smooth(THREE.MathUtils.clamp((at - i - 0.06) / 0.88, 0, 1));
    pos.lerpVectors(frames[i].pos, frames[i + 1].pos, f);
    look.lerpVectors(frames[i].target, frames[i + 1].target, f);

    if (focus !== null && blend > 0) {
      const display = displays[focus];
      const d = fitDistance(display.w, display.h, 0.9) * 1.32;
      focusFrame.target.copy(display.center);
      focusFrame.pos.copy(display.center).addScaledVector(display.normal, d);
      focusFrame.target.y += display.h * 0.12;
      focusFrame.pos.y += display.h * 0.12;
      const b = smooth(blend);
      pos.lerp(focusFrame.pos, b);
      look.lerp(focusFrame.target, b);
    }

    let shift = THREE.MathUtils.lerp(frames[i].shift, frames[i + 1].shift, f);
    if (focus !== null) shift = THREE.MathUtils.lerp(shift, aspect > 1.2 ? 0.14 : 0, smooth(blend));
    camera.setViewOffset(view.w, view.h, -shift * view.w, 0, view.w, view.h);

    look.x += sway.x * 0.35;
    look.y += sway.y * 0.2;
    camera.position.copy(pos);
    camera.lookAt(look);
    lamp.position.set(pos.x, pos.y + 2, pos.z - 3);
    scene.fog.far = Math.max(44, pos.distanceTo(look) + 26);
    scene.fog.near = Math.min(8, scene.fog.far - 30);

    let moving = false;
    displays.forEach((display, k) => {
      const goal = 0.125 + (k === hover ? 0.14 : 0);
      const step = goal - display.art.position.z;
      if (Math.abs(step) > 0.002) moving = true;
      display.art.position.z += step * 0.2;
      display.panel.material.color.lerp(k === hover ? lit : plain, 0.2);
    });

    loadNear();
    renderer.render(scene, camera);
    state.dirty = false;
    return moving;
  };

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const pick = (x, y) => {
    pointer.set(x, y);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(
      displays.map((display) => display.art),
      false,
    )[0];
    return hit && hit.distance < 30 ? hit.object.userData.index : null;
  };

  const dispose = () => {
    scene.traverse((node) => {
      if (node.geometry) node.geometry.dispose();
      if (node.material) {
        if (node.material.map) node.material.map.dispose();
        node.material.dispose();
      }
    });
    renderer.dispose();
  };

  return { poses, displays, resize, render, pick, dispose, state };
}
