import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { paint } from "./paint";
import carCabin from "../../assets/models/car-cabin.glb";
import { moments, startLength } from "./cockpit";
import { createScreen } from "./screen";

const pink = "#ff8fbe";

const grainTexture = () => {
  const size = 256;
  const high = new Float32Array(size * size);
  const dots = Array.from({ length: 900 }, () => [Math.random() * size, Math.random() * size]);
  const cells = Array.from({ length: 256 }, () => []);
  dots.forEach((dot) => cells[Math.floor(dot[1] / 16) * 16 + Math.floor(dot[0] / 16)].push(dot));
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let first = 99;
      let second = 99;
      for (let j = -1; j < 2; j++) {
        for (let i = -1; i < 2; i++) {
          const col = Math.floor(x / 16) + i;
          const row = Math.floor(y / 16) + j;
          cells[((row + 16) % 16) * 16 + ((col + 16) % 16)].forEach(([a, b]) => {
            const dx = a + (col < 0 ? -size : col > 15 ? size : 0) - x;
            const dy = b + (row < 0 ? -size : row > 15 ? size : 0) - y;
            const gap = Math.hypot(dx, dy);
            if (gap < first) {
              second = first;
              first = gap;
            } else if (gap < second) second = gap;
          });
        }
      }
      high[y * size + x] = Math.min(1, (second - first) / 3.5);
    }
  }
  const data = new Uint8Array(size * size * 4);
  const at = (x, y) => high[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      data[i] = 128 + (at(x - 1, y) - at(x + 1, y)) * 90;
      data[i + 1] = 128 + (at(x, y - 1) - at(x, y + 1)) * 90;
      data[i + 2] = 190 + at(x, y) * 65;
      data[i + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
};

const leafTexture = () => {
  const texture = paint(1024, 1024, (ctx) => {
    for (let cell = 0; cell < 4; cell++) {
      const cx = 256 + (cell % 2) * 512;
      const cy = 256 + Math.floor(cell / 2) * 512;
      for (let i = 0; i < 480; i++) {
        const turn = Math.random() * Math.PI * 2;
        const far = 215 * Math.sqrt(Math.random());
        const long = 9 + Math.random() * 11;
        ctx.save();
        ctx.translate(cx + Math.cos(turn) * far, cy + Math.sin(turn) * far);
        ctx.rotate(turn + (Math.random() - 0.5) * 2);
        ctx.fillStyle = `hsl(${66 + Math.random() * 26} ${10 + Math.random() * 14}% ${42 + (i / 480) * 40}%)`;
        ctx.beginPath();
        ctx.moveTo(-long, 0);
        ctx.quadraticCurveTo(0, -long * 0.55, long, 0);
        ctx.quadraticCurveTo(0, long * 0.55, -long, 0);
        ctx.fill();
        ctx.restore();
      }
    }
  });
  texture.flipY = false;
  return texture;
};

const skyTexture = () =>
  paint(2048, 1024, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h / 2);
    sky.addColorStop(0, "#6f9fd0");
    sky.addColorStop(0.55, "#a3c5e4");
    sky.addColorStop(0.85, "#d3e3ef");
    sky.addColorStop(1, "#edf1f1");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      const x = Math.random() * w;
      const y = h * (0.2 + Math.random() * 0.24);
      for (let j = 0; j < 26; j++) {
        const r = 14 + Math.random() * 44;
        const px = x + (Math.random() - 0.5) * 320;
        const py = y + (Math.random() - 0.5) * 26;
        const puff = ctx.createRadialGradient(px, py, 0, px, py, r);
        puff.addColorStop(0, "rgba(255,255,255,0.16)");
        puff.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = puff;
        ctx.fillRect(px - r, py - r, r * 2, r * 2);
      }
    }
  });

const panel = { side: 0.025, top: 0.014, corner: 0.032, low: 0.012 };

const signs = {
  1: "hazard",
  2: "P",
  3: "R N D",
  4: "park",
  5: "A",
  6: "H",
  7: "mirror",
  8: "lock",
  9: "lock",
  10: "lamp",
  11: "lamp",
  12: "lamp",
  16: "VOL",
  17: "MODE",
  18: "‹",
  19: "›",
  20: "phone",
  21: "voice",
  22: "SET",
  23: "RES",
  24: "‹",
  25: "›",
  26: "phone",
  27: "OK",
};

const signTexture = () => {
  const texture = paint(1024, 1024, (ctx) => {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const lines = (...points) => {
      ctx.beginPath();
      points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    };
    const ring = (r, from = 0, to = Math.PI * 2) => {
      ctx.beginPath();
      ctx.arc(0, 0, r, from, to);
      ctx.stroke();
    };
    const write = (text, size) => {
      ctx.font = `600 ${size}px Archivo, sans-serif`;
      ctx.fillText(text, 0, 4, 120);
    };
    const shapes = {
      hazard: () => {
        ctx.strokeStyle = "#ff5a52";
        ctx.lineWidth = 9;
        lines([0, -40], [44, 34], [-44, 34], [0, -40], [44, 34]);
        lines([0, -10], [18, 20], [-18, 20], [0, -10], [18, 20]);
      },
      park: () => {
        ring(30);
        ring(46, -0.7, 0.7);
        ring(46, Math.PI - 0.7, Math.PI + 0.7);
        write("P", 40);
      },
      mirror: () => {
        ring(52);
        [0, 1, 2, 3].forEach(() => {
          lines([-7, -30], [0, -38], [7, -30]);
          ctx.rotate(Math.PI / 2);
        });
      },
      lock: () => {
        ctx.strokeRect(-24, -4, 48, 36);
        ctx.beginPath();
        ctx.arc(0, -6, 16, Math.PI, 0);
        ctx.stroke();
      },
      lamp: () => {
        ring(20, Math.PI, 0);
        lines([-30, 0], [30, 0]);
        lines([-18, 16], [-26, 34]);
        lines([0, 16], [0, 36]);
        lines([18, 16], [26, 34]);
      },
      phone: () => {
        ctx.beginPath();
        ctx.arc(20, -20, 48, 1.75, 2.95);
        ctx.stroke();
        lines([10, 27], [24, 20]);
        lines([-27, -12], [-18, -24]);
      },
      voice: () => {
        ctx.strokeRect(-9, -36, 18, 40);
        ctx.beginPath();
        ctx.arc(0, -2, 24, 0, Math.PI);
        ctx.stroke();
        lines([0, 22], [0, 36]);
      },
    };
    Object.entries(signs).forEach(([cell, sign]) => {
      ctx.save();
      ctx.translate(((cell % 8) + 0.5) * 128, (Math.floor(cell / 8) + 0.5) * 128);
      ctx.fillStyle = "#e9e4e2";
      ctx.strokeStyle = "#e9e4e2";
      ctx.lineWidth = 6;
      if (shapes[sign]) shapes[sign]();
      else write(sign, sign.length > 6 ? 22 : sign.length > 3 ? 38 : sign.length > 1 ? 46 : 92);
      ctx.restore();
    });
  });
  return texture;
};

const lightVertex = `
  attribute vec4 _tone;
  attribute vec4 _light;
  varying vec3 vTone;
  varying vec3 vLight;
  varying vec3 vSpot;
  varying vec3 vFace;
`;

const coat = ({ grain = 0, scale = 1, streak = 0, tiles = 0, shine = 1 }, shared) => {
  const patch = (shader) => {
    Object.assign(shader.uniforms, shared);
    shader.vertexShader = shader.vertexShader.replace("#include <common>", `#include <common>${lightVertex}`).replace(
      "#include <begin_vertex>",
      `#include <begin_vertex>
      vTone = _tone.rgb;
      vLight = _light.rgb;
      vSpot = (modelMatrix * vec4(position, 1.0)).xyz;
      vFace = mat3(modelMatrix) * normal;`,
    );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform sampler2D skin;
        uniform vec3 tint;
        uniform float level;
        uniform float glare;
        varying vec3 vTone;
        varying vec3 vLight;
        varying vec3 vSpot;
        varying vec3 vFace;
        float worn = 1.0;`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        diffuseColor.rgb *= vTone * vTone;
        ${
          tiles
            ? `vec2 cell = abs(fract(vSpot.xz / ${tiles.toFixed(2)}) - 0.5);
        vec2 soft = fwidth(vSpot.xz / ${tiles.toFixed(2)});
        vec2 gap = smoothstep(0.5 - soft * 1.2 - 0.006, vec2(0.5) - 0.002, cell) * clamp(0.02 / soft, 0.0, 1.0);
        vec2 id = floor(vSpot.xz / ${tiles.toFixed(2)});
        diffuseColor.rgb *= (0.95 + 0.08 * fract(sin(dot(id, vec2(12.9, 78.2))) * 437.5)) * (1.0 - 0.45 * max(gap.x, gap.y));`
            : ""
        }`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        grain || streak
          ? `vec3 way = abs(vFace);
        vec3 side = way.x > way.y && way.x > way.z ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
        vec3 rise = way.y > way.x && way.y > way.z ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
        vec2 place = vec2(dot(vSpot, side), dot(vSpot, rise)) * vec2(${scale.toFixed(1)}, ${(streak ? scale / 24 : scale).toFixed(1)});
        vec3 bump = texture2D(skin, place).xyz;
        vec3 push = side * (bump.x - 0.5) + rise * (bump.y - 0.5);
        normal = normalize(normal + (viewMatrix * vec4(push, 0.0)).xyz * ${(grain || streak).toFixed(2)});
        worn = ${grain ? "0.72 + 0.28 * smoothstep(0.75, 1.0, bump.z)" : "0.8 + 0.4 * bump.x"};`
          : "",
      )
      .replace(
        "#include <lights_fragment_end>",
        `#include <lights_fragment_end>
        float day = vLight.x * vLight.x;
        vec3 lamp = vec3(1.0, 0.985, 0.965) * (day * 2.3 + 0.012) + tint * vLight.y * vLight.y * level + vec3(0.25, 0.75, 0.7) * vLight.z * vLight.z * glare;
        reflectedLight.directDiffuse = vec3(0.0);
        reflectedLight.directSpecular = vec3(0.0);
        reflectedLight.indirectDiffuse = material.diffuseColor * lamp * worn;
        reflectedLight.indirectSpecular *= ${shine.toFixed(2)} * smoothstep(0.0, 0.14, day) * worn;`,
      );
  };
  return patch;
};

const looks = {
  leather: { roughness: 0.42, grain: 0.22, scale: 17, shine: 1.7 },
  plastic: { roughness: 0.55, grain: 0.12, scale: 24, shine: 0.7 },
  gloss: { roughness: 0.09, shine: 0.8 },
  metal: { roughness: 0.3, metalness: 1, shine: 1.25 },
  chrome: { roughness: 0.16, metalness: 1, shine: 1.5 },
  brushed: { roughness: 0.38, metalness: 0.35, streak: 0.3, scale: 10, shine: 1 },
  cloth: { roughness: 0.95, grain: 0.3, scale: 34, shine: 0.3 },
  carpet: { roughness: 1, grain: 0.7, scale: 20, shine: 0.1 },
  thread: { roughness: 0.8, shine: 0.2 },
  shell: { roughness: 0.9, shine: 0 },
  paint: { roughness: 0.12, metalness: 0.3, shine: 1 },
  stone: { roughness: 0.6, tiles: 1.2, shine: 0.12 },
};

const flatLook = {
  vertexShader: `
    attribute vec4 _tone;
    attribute vec4 _light;
    varying vec3 vTone;
    varying vec2 vUv;
    void main() {
      vTone = _tone.rgb * _tone.rgb * _light.x * _light.x;
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    varying vec3 vTone;
    varying vec2 vUv;
    #ifdef LEAF
      uniform sampler2D map;
    #endif
    void main() {
      vec3 tone = vTone;
      #ifdef LEAF
        vec4 leaf = texture2D(map, vUv);
        if (leaf.a < 0.42) discard;
        tone *= leaf.rgb * 1.9;
      #endif
      gl_FragColor = vec4(tone * 1.12, 1.0);
      #include <colorspace_fragment>
    }
  `,
};

const mirrorLook = {
  vertexShader: `
    uniform mat4 seen;
    varying vec4 vSeen;
    void main() {
      vec4 spot = modelMatrix * vec4(position, 1.0);
      vSeen = seen * spot;
      gl_Position = projectionMatrix * viewMatrix * spot;
    }
  `,
  fragmentShader: `
    uniform sampler2D map;
    varying vec4 vSeen;
    void main() {
      gl_FragColor = vec4(texture2D(map, vSeen.xy / vSeen.w * 0.5 + 0.5).rgb * 0.92, 1.0);
      #include <colorspace_fragment>
    }
  `,
};

export function createCabin({ renderer, calm }) {
  const group = new THREE.Group();
  group.visible = false;
  const kept = [];
  const keep = (thing) => {
    kept.push(thing);
    return thing;
  };
  const shared = {
    skin: { value: null },
    tint: { value: new THREE.Color(pink) },
    level: { value: 0 },
    glare: { value: 0 },
  };
  let display = null;
  const glow = keep(new THREE.MeshBasicMaterial({ color: pink, toneMapped: false }));
  const ring = keep(new THREE.MeshBasicMaterial({ color: pink, toneMapped: false }));
  const unseen = keep(new THREE.MeshBasicMaterial({ visible: false }));
  const box = new THREE.BoxGeometry(1, 1, 1);
  const press = new THREE.Mesh(box, unseen);
  const glass = new THREE.Mesh(box, unseen);
  const button = new THREE.Group();
  const view = new THREE.Vector3();
  const mirrors = [];

  const surface = (name) => {
    if (name === "led") return glow;
    if (name === "led2") return keep(new THREE.MeshBasicMaterial({ color: "#ffe9d2", toneMapped: false }));
    if (name === "decal") {
      const map = keep(signTexture());
      return keep(new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    }
    if (name === "pane") return keep(new THREE.MeshStandardMaterial({ color: "#39464a", roughness: 0.04, metalness: 0.9 }));
    if (name.startsWith("mirror")) {
      const uniforms = { map: { value: null }, seen: { value: new THREE.Matrix4() } };
      return keep(new THREE.ShaderMaterial({ ...mirrorLook, uniforms }));
    }
    const look = looks[name];
    if (look) {
      const { roughness, metalness = 0, ...rest } = look;
      const material = keep(new THREE.MeshStandardMaterial({ roughness, metalness }));
      material.onBeforeCompile = coat(rest, shared);
      material.customProgramCacheKey = () => name;
      return material;
    }
    const leaf = name === "leaf";
    const material = keep(new THREE.ShaderMaterial({ ...flatLook, side: leaf ? THREE.DoubleSide : THREE.FrontSide }));
    if (leaf) {
      material.defines = { LEAF: "" };
      material.uniforms = { map: { value: keep(leafTexture()) } };
    }
    return material;
  };

  const addDisplay = ({ cluster: left, welcome: right, tilt, wide }) => {
    const start = left[0] - wide.c / 2 - panel.side;
    const w = right[0] + wide.w / 2 + panel.side - start;
    const h = wide.h + panel.top * 2;
    glass.scale.set(w, h, 0.03);
    glass.position.set(start + w / 2, left[1], left[2]);
    glass.rotation.x = tilt;
    const { corner } = panel;
    const shape = new THREE.Shape();
    shape.absarc(w / 2 - corner, h / 2 - corner, corner, 0, Math.PI / 2);
    shape.absarc(corner - w / 2, h / 2 - corner, corner, Math.PI / 2, Math.PI);
    shape.absarc(corner - w / 2, corner - h / 2, corner, Math.PI, Math.PI * 1.5);
    shape.absarc(w / 2 - corner, corner - h / 2, corner, Math.PI * 1.5, Math.PI * 2);
    const geometry = new THREE.ShapeGeometry(shape, 10);
    const { position, uv } = geometry.attributes;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5);
    display = createScreen({ wide: w, high: h, low: panel.low, keep });
    const mesh = new THREE.Mesh(geometry, display.material);
    mesh.position.copy(glass.position);
    mesh.rotation.x = tilt;
    group.add(mesh);
    return display.load();
  };

  const addButton = (place) => {
    button.applyMatrix4(new THREE.Matrix4().fromArray(place));
    const face = keep(
      paint(256, 256, (ctx) => {
        ctx.fillStyle = "#151213";
        ctx.beginPath();
        ctx.arc(128, 128, 126, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f3ecec";
        ctx.textAlign = "center";
        ctx.font = "600 46px Archivo, sans-serif";
        ctx.fillText("START", 128, 122);
        ctx.fillText("STOP", 128, 172);
      }),
    );
    const cap = new THREE.Mesh(new THREE.CircleGeometry(0.0215, 40), keep(new THREE.MeshBasicMaterial({ map: face, transparent: true })));
    cap.position.z = 0.0125;
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.0232, 0.0016, 8, 48), ring);
    halo.position.z = 0.0122;
    press.scale.set(0.075, 0.075, 0.05);
    press.position.z = 0.02;
    button.add(cap, halo, press);
    group.add(button);
  };

  const sky = () => {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(80, 40, 24),
      keep(new THREE.MeshBasicMaterial({ map: keep(skyTexture()), side: THREE.BackSide, toneMapped: false })),
    );
    dome.position.y = -2;
    group.add(dome);
  };

  const outside = (work) => {
    const { enabled } = renderer.xr;
    const target = renderer.getRenderTarget();
    const { parent } = group;
    const { visible } = group;
    const scene = new THREE.Scene();
    renderer.xr.enabled = false;
    group.visible = true;
    scene.add(group);
    scene.updateMatrixWorld(true);
    work(scene);
    if (parent) parent.add(group);
    group.visible = visible;
    group.updateMatrixWorld(true);
    renderer.setRenderTarget(target);
    renderer.xr.enabled = enabled;
  };

  const reflect = (scene) => {
    const eye = view;
    const camera = new THREE.PerspectiveCamera();
    mirrors.forEach((mesh) => (mesh.visible = false));
    mirrors.forEach((mesh) => {
      mesh.geometry.computeBoundingBox();
      const size = mesh.geometry.boundingBox.getSize(new THREE.Vector3()).multiply(mesh.scale);
      const middle = mesh.geometry.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(mesh.matrixWorld);
      const out = eye.clone().sub(middle);
      const gap = out.length();
      const back = { mirrorL: [-0.16, -0.02, 1], mirrorR: [0.2, -0.02, 1], mirrorC: [0.12, -0.04, 1] }[mesh.name];
      const normal = out.clone().normalize().add(new THREE.Vector3(...back).normalize()).normalize();
      camera.position.copy(eye).addScaledVector(normal, -2 * out.dot(normal));
      camera.lookAt(middle);
      const half = size.x * 0.62;
      const tall = size.y * 0.75;
      const near = gap + 0.09;
      const grow = near / gap;
      camera.projectionMatrix.makePerspective(-half * grow, half * grow, tall * grow, -tall * grow, near, 90);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      camera.updateMatrixWorld(true);
      const shot = keep(new THREE.WebGLRenderTarget(512, Math.round((512 * tall) / half), { samples: 4, type: THREE.HalfFloatType }));
      renderer.setRenderTarget(shot);
      renderer.clear();
      renderer.render(scene, camera);
      mesh.material.uniforms.map.value = shot.texture;
      mesh.material.uniforms.seen.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    });
    mirrors.forEach((mesh) => (mesh.visible = true));
  };

  let ready = null;
  const load = () => {
    ready ||= new GLTFLoader().loadAsync(carCabin).then(async (gltf) => {
      const { place, start: spot, eye } = gltf.scene.userData;
      view.set(...eye);
      shared.skin.value = keep(grainTexture());
      gltf.scene.traverse((node) => {
        if (!node.isMesh) return;
        node.material = surface(node.name);
        if (node.name.startsWith("mirror")) mirrors.push(node);
      });
      group.add(gltf.scene, glass);
      sky();
      addButton(spot.m);
      await addDisplay(place);
      outside((scene) => {
        const maker = new THREE.PMREMGenerator(renderer);
        const around = keep(maker.fromScene(scene, 0, 0.05, 100, { position: view })).texture;
        maker.dispose();
        group.traverse((node) => {
          if (node.material && node.material.isMeshStandardMaterial) node.material.envMap = around;
        });
        reflect(scene);
      });
    });
    return ready;
  };

  const quiet = moments(0);
  let clock = -1;
  let beat = 0;
  let down = 0;
  let lit = 0;

  const enter = () => {
    clock = -1;
    group.visible = true;
  };
  const leave = () => (group.visible = false);
  const start = () => {
    down = 1;
    clock = calm ? startLength : 0;
  };

  const update = (time) => {
    if (!group.visible) return;
    beat += time;
    if (clock >= 0) clock = Math.min(startLength, clock + time);
    const now = clock < 0 ? quiet : moments(clock);
    if (display) Object.entries(display.show).forEach(([name, uniform]) => (uniform.value = now[name]));
    shared.level.value = 0.05 + now.light * 0.85;
    shared.glare.value = 0.32;
    glow.color.set(pink).multiplyScalar(0.12 + now.light * 0.95);
    down = Math.max(0, down - time * 3.5);
    button.children.forEach((part, i) => {
      if (i < 2) part.position.z = 0.0123 - 0.004 * Math.sin(down * Math.PI);
    });
    lit += ((press.userData.on ? 1 : 0) - lit) * 0.2;
    const wait = clock < 0 && !calm ? 0.35 * Math.sin(beat * 2.6) : 0;
    ring.color.set(pink).multiplyScalar(Math.min(1.6, 0.75 + wait + lit * 0.7));
  };

  const dispose = () => kept.forEach((thing) => thing.dispose());

  return { group, press, glass, view, load, enter, leave, start, update, dispose };
}
