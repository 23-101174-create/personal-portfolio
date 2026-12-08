import { useEffect, useRef } from "react";
import { Renderer, Program, Mesh, Triangle, Plane, Texture, RenderTarget } from "ogl";
import "./FlexCarousel.css";

const cardVertex = `#version 300 es
in vec3 position;
in vec2 uv;
uniform vec4 uRect;
uniform vec2 uResolution;
out vec2 vLocal;
void main() {
  vLocal = vec2(position.x, -position.y) * uRect.zw;
  vec2 px = uRect.xy + vLocal;
  gl_Position = vec4(px.x / uResolution.x * 2.0 - 1.0, 1.0 - px.y / uResolution.y * 2.0, 0.0, 1.0);
}
`;

const cardFragment = `#version 300 es
precision highp float;
uniform sampler2D tMap;
uniform vec2 uSize;
uniform float uAlpha;
uniform float uReady;
uniform float uDpr;
uniform vec3 uPlaceholder;
in vec2 vLocal;
out vec4 fragColor;

void main() {
  vec2 d = abs(vLocal) - uSize * 0.5;
  float mask = clamp(0.5 - max(d.x, d.y) * uDpr, 0.0, 1.0);
  vec2 uv = vLocal / uSize + 0.5;
  uv.y = 1.0 - uv.y;
  vec3 color = mix(uPlaceholder, texture(tMap, uv).rgb, uReady);
  float alpha = mask * uAlpha;
  fragColor = vec4(color * alpha, alpha);
}
`;

const lensVertex = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const lensFragment = `#version 300 es
precision highp float;
uniform sampler2D tScene;
uniform vec2 uResolution;
uniform float uDpr;
uniform vec2 uCenter;
uniform vec2 uHalf;
uniform float uAngle;
uniform float uInner;
uniform float uOuter;
uniform float uFlow;
uniform float uDispersion;
uniform float uStrength;
uniform float uSceneAlpha;
out vec4 fragColor;

void main() {
  vec2 frag = gl_FragCoord.xy / uDpr;
  vec2 uv = frag / uResolution;
  vec2 rel = frag - vec2(uCenter.x, uResolution.y - uCenter.y);
  float ca = cos(uAngle);
  float sa = sin(uAngle);
  vec2 local = vec2(ca * rel.x + sa * rel.y, -sa * rel.x + ca * rel.y);
  vec2 k = max(abs(local) / uHalf, vec2(1e-5));
  float nd = length(k);
  vec2 grad = k * sign(local) / uHalf / nd;
  float glen = max(length(grad), 1e-6);
  float edge = (nd - 1.0) / glen;
  vec2 outward = grad / glen;
  vec2 normal = vec2(ca * outward.x - sa * outward.y, sa * outward.x + ca * outward.y);
  vec2 along = vec2(-normal.y, normal.x);

  float t = clamp((edge + uInner) / (uInner + uOuter), 0.0, 1.0);
  float ramp = t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
  float slope = 16.0 * t * t * (1.0 - t) * (1.0 - t);
  float reachX = rel.x / (uResolution.x * 0.5);
  float side = smoothstep(0.02, 0.3, abs(reachX)) * sign(reachX);
  float lift = ramp * side * uFlow * uStrength;
  vec2 swirl = along * along.y * side * slope * uFlow * uStrength * 0.35;
  vec2 shifted = uv + (vec2(0.0, -lift) - swirl) / uResolution;

  vec2 texels = uResolution * uDpr;
  vec2 gx = dFdx(shifted);
  vec2 gy = dFdy(shifted);
  gx *= min(1.0, 3.0 / max(length(gx * texels), 1e-4));
  gy *= min(1.0, 3.0 / max(length(gy * texels), 1e-4));

  vec4 color = textureGrad(tScene, shifted, gx, gy);
  vec2 spread = vec2(0.0, side * slope * uFlow * uStrength) / uResolution * uDispersion;
  float spreadPx = length(spread * texels);
  if (color.a > 0.002 && spreadPx > 0.25) {
    vec3 base = color.rgb / color.a;
    vec3 sumColor = vec3(0.0);
    vec3 sumWeight = vec3(0.0);
    for (int i = 0; i < 12; i++) {
      float s = (float(i) + 0.5) / 12.0;
      vec4 c = textureGrad(tScene, shifted + spread * (s - 0.5), gx, gy);
      vec3 w = max(1.0 - abs(vec3(s) - vec3(0.15, 0.5, 0.85)) * 2.6, 0.0) * c.a;
      sumColor += c.rgb * (w / max(c.a, 0.002));
      sumWeight += w;
    }
    vec3 split = mix(base, sumColor / max(sumWeight, vec3(1e-4)), clamp(sumWeight * 2.0, 0.0, 1.0));
    color.rgb = mix(color.rgb, clamp(split, 0.0, 1.0) * color.a, smoothstep(0.25, 1.5, spreadPx));
  }

  fragColor = color * uSceneAlpha;
}
`;

const settings = {
  cardHeight: 0.64,
  gap: 12,
  lensWidth: 0.74,
  lensHeight: 1.18,
  tilt: 62,
  bend: 0.34,
  reach: 0.38,
  dispersion: 0.45,
  squeeze: 0.2,
};

const wrap = (value, size) => ((((value + size / 2) % size) + size) % size) - size / 2;
const clamp01 = (value) => Math.min(Math.max(value, 0), 1);
const easeOut = (value) => 1 - Math.pow(1 - clamp01(value), 3);
const easeOutQuint = (value) => 1 - Math.pow(1 - clamp01(value), 5);
const easeInOut = (value) => {
  const t = clamp01(value);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

function FlexCarousel({ items }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;

    const renderer = new Renderer({
      dpr: Math.min(window.devicePixelRatio || 1, 2),
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
    });
    const gl = renderer.gl;
    if (!renderer.isWebgl2) return;

    gl.clearColor(0, 0, 0, 0);
    const canvas = gl.canvas;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    container.prepend(canvas);

    const cardProgram = new Program(gl, {
      vertex: cardVertex,
      fragment: cardFragment,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tMap: { value: new Texture(gl) },
        uRect: { value: [0, 0, 1, 1] },
        uResolution: { value: [1, 1] },
        uSize: { value: [1, 1] },
        uAlpha: { value: 1 },
        uReady: { value: 0 },
        uDpr: { value: 1 },
        uPlaceholder: { value: [0.5, 0.5, 0.5] },
      },
    });
    cardProgram.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const cardMesh = new Mesh(gl, { geometry: new Plane(gl), program: cardProgram });

    const target = new RenderTarget(gl, {
      width: 2,
      height: 2,
      depth: false,
      minFilter: gl.LINEAR_MIPMAP_LINEAR,
      magFilter: gl.LINEAR,
    });

    const lensUniforms = {
      tScene: { value: target.texture },
      uResolution: { value: [1, 1] },
      uDpr: { value: 1 },
      uCenter: { value: [0, 0] },
      uHalf: { value: [1, 1] },
      uAngle: { value: 0 },
      uInner: { value: 60 },
      uOuter: { value: 80 },
      uFlow: { value: 0 },
      uDispersion: { value: 0 },
      uStrength: { value: 0 },
      uSceneAlpha: { value: 0 },
    };
    const lensMesh = new Mesh(gl, {
      geometry: new Triangle(gl),
      program: new Program(gl, {
        vertex: lensVertex,
        fragment: lensFragment,
        uniforms: lensUniforms,
        depthTest: false,
        depthWrite: false,
      }),
    });

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const introDuration = reducedMotion ? 0.35 : 2.1;

    let slots = [];
    let width = 1;
    let height = 1;
    let pos = 0;
    let vel = 0;
    let goal = 0;
    let mode = "spring";
    let wheelAt = 0;
    let raf = 0;
    let last = performance.now();
    let alive = true;
    let dirty = true;
    let resizePending = false;
    let activeIndex = -1;
    let hover = "";
    let energy = 0;
    let lastPos = 0;
    let lastLoop = 0;
    let instances = [];
    const startedAt = performance.now();
    const intro = { t: 0, running: false, done: false };
    const focus = { index: -1, pending: -1, t: 0, v: 0, target: 0 };
    const pointer = {
      x: 0,
      y: 0,
      over: false,
      down: false,
      id: -1,
      startX: 0,
      startY: 0,
      startPos: 0,
      dragging: false,
      touch: false,
      samples: [],
    };

    const loadSlot = (item) => {
      const texture = new Texture(gl, {
        generateMipmaps: true,
        minFilter: gl.LINEAR_MIPMAP_LINEAR,
        magFilter: gl.LINEAR,
      });
      const slot = { texture, aspect: 0.8, loaded: false, failed: false, ready: 0, color: [0.5, 0.5, 0.5] };
      const image = new Image();
      image.onload = () => {
        if (!alive) return;
        texture.image = image;
        texture.update();
        slot.aspect = image.naturalWidth / image.naturalHeight;
        slot.color = averageColor(image);
        slot.loaded = true;
        dirty = true;
        start();
      };
      image.onerror = () => {
        slot.failed = true;
        dirty = true;
        start();
      };
      image.src = item.src;
      return slot;
    };

    const averageColor = (image) => {
      const probe = document.createElement("canvas");
      probe.width = 8;
      probe.height = 8;
      const ctx = probe.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(image, 0, 0, 8, 8);
      const data = ctx.getImageData(0, 0, 8, 8).data;
      const sum = [0, 0, 0];
      for (let i = 0; i < data.length; i += 4) {
        sum[0] += data[i];
        sum[1] += data[i + 1];
        sum[2] += data[i + 2];
      }
      return sum.map((value) => value / 64 / 255);
    };

    const metrics = () => {
      const cardH = Math.max(24, Math.min(settings.cardHeight * height, width * (width < 600 ? 0.6 : 0.4)));
      const widths = slots.map((slot) => slot.aspect * cardH);
      const centers = [];
      let cursor = 0;
      for (let i = 0; i < widths.length; i++) {
        centers.push(cursor + widths[i] / 2);
        cursor += widths[i] + settings.gap;
      }
      return { cardH, widths, centers, loop: Math.max(cursor, 1) };
    };

    const nearest = (m, at) => {
      let best = 0;
      let bestDist = Infinity;
      for (let i = 0; i < m.centers.length; i++) {
        const dist = Math.abs(wrap(m.centers[i] - at, m.loop));
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      }
      return best;
    };

    const snapPoint = (m, at) => {
      const i = nearest(m, at);
      return at + wrap(m.centers[i] - at, m.loop);
    };

    const step = (m, delta) => {
      let at = snapPoint(m, goal);
      let index = nearest(m, at);
      const n = m.centers.length;
      const next = (index + (delta > 0 ? 1 : n - 1)) % n;
      at += delta > 0
        ? m.widths[index] / 2 + settings.gap + m.widths[next] / 2
        : -(m.widths[next] / 2 + settings.gap + m.widths[index] / 2);
      goal = at;
      mode = "spring";
      dirty = true;
      start();
    };

    const openFocus = (index) => {
      focus.index = index;
      focus.pending = -1;
      focus.target = 1;
      dirty = true;
      start();
    };

    const closeFocus = () => {
      focus.pending = -1;
      if (focus.target === 0) return false;
      focus.target = 0;
      dirty = true;
      start();
      return true;
    };

    const skipIntro = () => {
      if (intro.running) intro.t = 1;
    };

    const introEffects = () => {
      if (!intro.running && !intro.done) return { sceneAlpha: 0, strength: 0, card: null };
      const t = intro.done ? 1 : intro.t;
      if (t >= 1) return { sceneAlpha: 1, strength: 1, card: null };
      if (reducedMotion) return { sceneAlpha: easeOut(t), strength: easeOut(t), card: null };
      return {
        sceneAlpha: 1,
        strength: easeInOut((t - 0.3) / 0.65),
        card: (rel) => {
          const delay = Math.min(Math.abs(rel) / (width * 0.6), 1) * 0.34;
          const local = clamp01((t - delay) / 0.6);
          return {
            alpha: clamp01(local * 4),
            y: (1 - easeOutQuint(local)) * height * 0.62,
            scale: 0.5 + 0.5 * easeInOut((local - 0.18) / 0.82),
          };
        },
      };
    };

    const applyResize = () => {
      width = Math.max(1, container.clientWidth);
      height = Math.max(1, container.clientHeight);
      renderer.dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4.5e6 / (width * height)));
      renderer.setSize(width, height);
      target.setSize(Math.max(2, Math.round(width * renderer.dpr)), Math.max(2, Math.round(height * renderer.dpr)));
      lensUniforms.tScene.value = target.texture;
      dirty = true;
    };

    const resize = () => {
      resizePending = true;
      start();
    };

    const render = (m, effects) => {
      const n = slots.length;
      const homeX = width / 2;
      const homeY = height / 2;
      const focusEase = easeInOut(clamp01(focus.t));
      const focusW = focus.index >= 0 ? m.widths[focus.index] : m.cardH;
      const focusScale = Math.max(1, Math.min(1.3, (height * 0.84) / m.cardH, (width * 0.92) / focusW));
      const shrink = 1 - settings.squeeze * energy;
      const draws = [];

      for (let i = 0; i < n; i++) {
        const w = m.widths[i];
        const baseRel = wrap(m.centers[i] - pos, m.loop);
        for (let k = -3; k <= 3; k++) {
          const rel = baseRel + k * m.loop;
          if (Math.abs(rel) - w / 2 > width + 40) continue;
          const fx = effects.card ? effects.card(rel) : null;
          let x = homeX + rel;
          let scale = shrink * (fx ? fx.scale : 1);
          let alpha = fx ? fx.alpha : 1;
          if (focus.t > 0) {
            if (i === focus.index && Math.abs(rel) < w) {
              scale *= 1 + (focusScale - 1) * focusEase;
            } else {
              const order = Math.min(Math.abs(rel) / width, 1) * 0.25;
              const part = easeInOut(clamp01(focus.t) * 1.25 - order);
              x += Math.sign(rel) * part * width * 0.7;
              alpha *= 1 - part;
            }
          }
          const cw = w * scale;
          if (alpha <= 0.001 || x + cw / 2 < -40 || x - cw / 2 > width + 40) continue;
          draws.push({ i, rel, x, y: homeY + (fx ? fx.y : 0), cw, ch: m.cardH * scale, alpha });
        }
      }

      draws.sort((a, b) => Math.abs(b.rel) - Math.abs(a.rel));
      instances = [];
      cardProgram.uniforms.uResolution.value = [width, height];
      cardProgram.uniforms.uDpr.value = renderer.dpr;
      let first = true;
      for (const draw of draws) {
        const slot = slots[draw.i];
        cardProgram.uniforms.tMap.value = slot.texture;
        cardProgram.uniforms.uRect.value = [draw.x, draw.y, draw.cw + 2, draw.ch + 2];
        cardProgram.uniforms.uSize.value = [draw.cw, draw.ch];
        cardProgram.uniforms.uAlpha.value = draw.alpha;
        cardProgram.uniforms.uReady.value = slot.ready;
        cardProgram.uniforms.uPlaceholder.value = slot.color;
        renderer.render({ scene: cardMesh, target, clear: first });
        first = false;
        instances.push({
          index: draw.i,
          x0: draw.x - draw.cw / 2,
          x1: draw.x + draw.cw / 2,
          y0: draw.y - draw.ch / 2,
          y1: draw.y + draw.ch / 2,
        });
      }
      if (first) {
        renderer.bindFramebuffer(target);
        gl.viewport(0, 0, target.width, target.height);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      renderer.bindFramebuffer();
      target.texture.bind();
      gl.generateMipmap(gl.TEXTURE_2D);

      const halfW = (settings.lensWidth * width) / 2;
      const halfH = (settings.lensHeight * width) / 2;
      const inner = Math.max(4, settings.reach * (halfW + halfH) * 0.5);
      lensUniforms.uResolution.value = [width, height];
      lensUniforms.uDpr.value = renderer.dpr;
      lensUniforms.uCenter.value = [homeX, homeY];
      lensUniforms.uHalf.value = [halfW, halfH];
      lensUniforms.uAngle.value = (settings.tilt * Math.PI) / 180;
      lensUniforms.uInner.value = inner;
      lensUniforms.uOuter.value = inner * 1.6;
      lensUniforms.uFlow.value = settings.bend * (halfW + halfH) * 0.45 * Math.min(1, width / 900 + 0.2);
      lensUniforms.uDispersion.value = settings.dispersion * 0.12;
      lensUniforms.uStrength.value = effects.strength * (1 - focusEase);
      lensUniforms.uSceneAlpha.value = effects.sceneAlpha;
      renderer.render({ scene: lensMesh });
    };

    const frame = (now) => {
      raf = 0;
      if (!alive) return;
      if (resizePending) {
        resizePending = false;
        applyResize();
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const m = metrics();
      let animating = false;

      if (m.loop !== lastLoop) {
        lastLoop = m.loop;
        goal = snapPoint(m, goal);
        pos = goal;
      }

      if (!intro.running && !intro.done) {
        const allLoaded = slots.every((slot) => slot.loaded || slot.failed);
        if (allLoaded || now - startedAt > 3500) {
          goal = snapPoint(m, goal);
          pos = goal;
          intro.running = true;
        }
      }
      if (intro.running) {
        intro.t = Math.min(1, intro.t + dt / introDuration);
        if (intro.t >= 1) {
          intro.running = false;
          intro.done = true;
        }
        animating = true;
      }

      if (mode === "wheel" && now - wheelAt > 150) {
        goal = snapPoint(m, goal);
        mode = "spring";
      }
      if (pointer.dragging) {
        animating = true;
      } else {
        const stiffness = mode === "wheel" ? 80 : 55;
        const damping = 2 * Math.sqrt(stiffness);
        const steps = Math.ceil(dt * 240);
        const h = dt / steps;
        for (let i = 0; i < steps; i++) {
          vel += (stiffness * (goal - pos) - damping * vel) * h;
          pos += vel * h;
        }
        if (Math.abs(goal - pos) < 0.05 && Math.abs(vel) < 0.5) {
          pos = goal;
          vel = 0;
        } else {
          animating = true;
        }
      }

      if (Math.abs(pos) > m.loop * 8) {
        const shift = Math.round(pos / m.loop) * m.loop;
        pos -= shift;
        goal -= shift;
        pointer.startPos -= shift;
      }

      activeIndex = nearest(m, pos);

      if (focus.pending >= 0 && mode === "spring" && Math.abs(goal - pos) < 1.5 && Math.abs(vel) < 30) {
        if (activeIndex === focus.pending) openFocus(activeIndex);
        else focus.pending = -1;
      }

      const travel = Math.abs(pos - lastPos) / dt;
      lastPos = pos;
      const energyTarget = reducedMotion ? 0 : Math.min(travel / 2600, 1);
      energy += (energyTarget - energy) * (1 - Math.exp(-dt / (energyTarget > energy ? 0.07 : 0.35)));
      if (energy > 0.001) animating = true;

      focus.v += (64 * (focus.target - focus.t) - 16 * focus.v) * dt;
      focus.t += focus.v * dt;
      if (Math.abs(focus.target - focus.t) < 0.0005 && Math.abs(focus.v) < 0.001) {
        focus.t = focus.target;
        focus.v = 0;
      } else {
        animating = true;
      }

      for (const slot of slots) {
        if (slot.loaded && slot.ready < 1) {
          slot.ready = Math.min(1, slot.ready + dt / 0.45);
          animating = true;
        }
      }

      if (dirty || animating) {
        dirty = false;
        render(m, introEffects());
      }

      let nextHover = "";
      if (pointer.over && !pointer.dragging && intro.done) {
        const hit = hitTest(pointer.x, pointer.y);
        if (focus.target > 0) nextHover = "close";
        else if (hit) nextHover = "open";
      }
      if (nextHover !== hover) {
        hover = nextHover;
        if (hover) container.setAttribute("data-hover", hover);
        else container.removeAttribute("data-hover");
      }

      if (animating || !intro.done || dirty || pointer.down) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf || !alive) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const hitTest = (x, y) =>
      instances.find((inst) => x >= inst.x0 && x <= inst.x1 && y >= inst.y0 && y <= inst.y1);

    const localPoint = (e) => {
      const rect = container.getBoundingClientRect();
      return [e.clientX - rect.left, e.clientY - rect.top];
    };

    const onPointerDown = (e) => {
      if (e.button > 0) return;
      skipIntro();
      const [x, y] = localPoint(e);
      pointer.down = true;
      pointer.id = e.pointerId;
      pointer.touch = e.pointerType === "touch";
      pointer.startX = x;
      pointer.startY = y;
      pointer.x = x;
      pointer.y = y;
      pointer.startPos = pos;
      pointer.dragging = false;
      pointer.samples = [{ x, t: performance.now() }];
      if (Math.abs(vel) > 40) {
        goal = pos;
        vel = 0;
      }
      dirty = true;
      start();
    };

    const onPointerMove = (e) => {
      const [x, y] = localPoint(e);
      pointer.x = x;
      pointer.y = y;
      pointer.over = true;
      if (pointer.down && e.pointerId === pointer.id) {
        const dx = x - pointer.startX;
        const dy = y - pointer.startY;
        const slop = pointer.touch ? 10 : 5;
        if (!pointer.dragging) {
          if (pointer.touch && Math.abs(dy) > slop && Math.abs(dy) > Math.abs(dx)) {
            pointer.down = false;
            return;
          }
          if (Math.abs(dx) > slop) {
            pointer.dragging = true;
            pointer.startX = x;
            pointer.startPos = pos;
            closeFocus();
            container.setPointerCapture(e.pointerId);
            container.setAttribute("data-dragging", "");
          }
        }
        if (pointer.dragging) {
          pos = pointer.startPos - (x - pointer.startX);
          goal = pos;
          vel = 0;
          const now = performance.now();
          pointer.samples.push({ x, t: now });
          while (pointer.samples.length > 2 && now - pointer.samples[0].t > 100) pointer.samples.shift();
        }
      }
      dirty = true;
      start();
    };

    const onPointerUp = (e) => {
      if (!pointer.down || e.pointerId !== pointer.id) return;
      pointer.down = false;
      container.removeAttribute("data-dragging");
      const m = metrics();

      if (pointer.dragging) {
        pointer.dragging = false;
        const now = performance.now();
        const first = pointer.samples[0];
        const lastSample = pointer.samples[pointer.samples.length - 1];
        let velocity = 0;
        if (lastSample.t > first.t && now - lastSample.t < 70) {
          velocity = -((lastSample.x - first.x) / (lastSample.t - first.t)) * 1000;
        }
        vel = velocity;
        goal = snapPoint(m, pos + velocity * 0.32);
        if (Math.abs(velocity) > 400 && Math.abs(goal - pos) < 1) step(m, velocity > 0 ? 1 : -1);
        mode = "spring";
        start();
        return;
      }

      if (closeFocus()) return;
      const [x, y] = localPoint(e);
      const hit = hitTest(x, y);
      if (!hit) return;
      if (hit.index === activeIndex && Math.abs(goal - pos) < 2) {
        openFocus(hit.index);
      } else {
        goal = snapPoint(m, pos + (hit.x0 + hit.x1) / 2 - width / 2);
        mode = "spring";
        focus.pending = hit.index;
        start();
      }
    };

    const onPointerLeave = () => {
      pointer.over = false;
      dirty = true;
      start();
    };

    const onPointerCancel = () => {
      pointer.down = false;
      pointer.dragging = false;
      container.removeAttribute("data-dragging");
      goal = snapPoint(metrics(), pos);
      mode = "spring";
      start();
    };

    const onWheel = (e) => {
      if (e.ctrlKey) return;
      e.preventDefault();
      skipIntro();
      if (closeFocus()) return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      goal += Math.max(-120, Math.min(120, delta)) * 1.25;
      mode = "wheel";
      wheelAt = performance.now();
      start();
    };

    const onKeyDown = (e) => {
      const m = metrics();
      if (e.key === "ArrowRight") {
        e.preventDefault();
        skipIntro();
        closeFocus();
        step(m, 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        skipIntro();
        closeFocus();
        step(m, -1);
      } else if (e.key === "Escape") {
        closeFocus();
      } else if (e.key === "Enter") {
        if (!closeFocus()) openFocus(activeIndex);
      }
    };

    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerup", onPointerUp);
    container.addEventListener("pointerleave", onPointerLeave);
    container.addEventListener("pointercancel", onPointerCancel);
    container.addEventListener("wheel", onWheel, { passive: false });
    container.addEventListener("keydown", onKeyDown);

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    slots = items.map(loadSlot);
    resize();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("pointerleave", onPointerLeave);
      container.removeEventListener("pointercancel", onPointerCancel);
      container.removeEventListener("wheel", onWheel);
      container.removeEventListener("keydown", onKeyDown);
      slots.forEach((slot) => gl.deleteTexture(slot.texture.texture));
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, [items]);

  return <div ref={containerRef} className="flex-carousel" tabIndex={0} />;
}

export default FlexCarousel;
