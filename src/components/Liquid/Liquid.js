import { useEffect, useRef, useState } from "react";
import { animate } from "framer-motion";
import * as THREE from "three";
import "./Liquid.css";

const vertex = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;

const fragment = `
uniform sampler2D from;
uniform sampler2D to;
uniform vec2 fromSize;
uniform vec2 toSize;
uniform vec2 screen;
uniform vec4 area;
uniform float progress;
varying vec2 vUv;

vec2 cover(vec2 uv, vec2 size) {
  float rs = screen.x / screen.y;
  float ri = size.x / size.y;
  vec2 scale = rs < ri ? vec2(rs / ri, 1.0) : vec2(1.0, ri / rs);
  return (uv - 0.5) * scale + 0.5;
}

vec4 frame(sampler2D tex, vec2 size, vec2 uv) {
  vec2 px = uv * screen;
  vec2 low = vec2(area.x, area.w);
  vec2 high = screen - vec2(area.z, area.y);
  vec2 room = high - low;
  vec2 fit = size * min(room.x / size.x, room.y / size.y);
  vec2 center = (low + high) * 0.5;
  vec2 q = abs(px - center) - fit * 0.5 + 16.0;
  float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 16.0;
  vec4 back = texture2D(tex, cover(uv, size), 6.0);
  back.rgb *= 0.78;
  vec4 image = texture2D(tex, clamp((px - center) / fit + 0.5, 0.0, 1.0));
  return mix(back, image, 1.0 - smoothstep(-1.0, 1.0, edge));
}

void main() {
  vec2 uv = vUv;
  float p = progress;
  float wave = sin(uv.x * 6.0 + p * 6.0) * 0.08 + sin(uv.x * 15.0 - p * 9.0) * 0.035;
  float line = p * 1.6 - 0.3 + wave;
  float dist = uv.y - line;
  float push = exp(-abs(dist) * 7.0) * sin(p * 3.14159);
  vec2 swirl = vec2(sin(uv.y * 18.0 + p * 12.0) * 0.035, 0.14);
  vec4 a = frame(from, fromSize, uv + swirl * push);
  vec4 b = frame(to, toSize, uv - swirl * push * 0.7);
  float mask = 1.0 - smoothstep(-0.008, 0.008, dist);
  gl_FragColor = mix(a, b, mask);
}
`;

function Liquid({ images, index, className = "" }) {
  const boxRef = useRef(null);
  const gl = useRef(null);
  const shown = useRef(index);
  const [failed, setFailed] = useState(false);
  const [moving, setMoving] = useState(false);
  const [area, setArea] = useState(null);
  const [ratio, setRatio] = useState(1.5);

  useEffect(() => {
    const box = boxRef.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true });
    } catch (error) {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    box.appendChild(renderer.domElement);

    const blank = new THREE.Texture();
    const textures = images.map((image) => new THREE.TextureLoader().load(image.src, () => draw()));
    const size = (i) => {
      const img = textures[i].image;
      return img && img.width ? new THREE.Vector2(img.width, img.height) : new THREE.Vector2(3, 2);
    };

    const uniforms = {
      from: { value: textures[shown.current] || blank },
      to: { value: textures[shown.current] || blank },
      fromSize: { value: new THREE.Vector2(3, 2) },
      toSize: { value: new THREE.Vector2(3, 2) },
      screen: { value: new THREE.Vector2(1, 1) },
      area: { value: new THREE.Vector4(0, 0, 0, 0) },
      progress: { value: 0 },
    };
    const scene = new THREE.Scene();
    const camera = new THREE.Camera();
    const material = new THREE.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    scene.add(mesh);

    const draw = () => {
      uniforms.fromSize.value = size(textures.indexOf(uniforms.from.value));
      uniforms.toSize.value = size(textures.indexOf(uniforms.to.value));
      renderer.render(scene, camera);
    };

    const resize = () => {
      renderer.setSize(box.clientWidth, box.clientHeight, false);
      const width = box.clientWidth;
      const height = box.clientHeight;
      uniforms.screen.value.set(width, height);
      if (width < 800) uniforms.area.value.set(14, 190, 14, 290);
      else uniforms.area.value.set(width * 0.13, 86, width * 0.13, 190);
      const [left, top, right, bottom] = uniforms.area.value.toArray();
      setArea({ left, top, right, bottom, room: [width - left - right, height - top - bottom] });
      draw();
    };
    resize();
    window.addEventListener("resize", resize);

    gl.current = { textures, uniforms, draw, tween: null };

    return () => {
      window.removeEventListener("resize", resize);
      gl.current?.tween?.stop();
      gl.current = null;
      textures.forEach((texture) => texture.dispose());
      mesh.geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [images]);

  useEffect(() => {
    const current = gl.current;
    if (!current || shown.current === index) return;
    const { textures, uniforms, draw } = current;
    current.tween?.stop();
    uniforms.from.value = uniforms.progress.value > 0.5 ? uniforms.to.value : uniforms.from.value;
    uniforms.to.value = textures[index];
    shown.current = index;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setMoving(true);
    current.tween = animate(0, 1, {
      duration: still ? 0 : 1.3,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (value) => {
        uniforms.progress.value = value;
        draw();
      },
      onComplete: () => {
        uniforms.from.value = textures[index];
        uniforms.progress.value = 0;
        draw();
        setMoving(false);
      },
    });
  }, [index]);

  return (
    <div className={`liquid ${className}`} ref={boxRef}>
      {failed && <img src={images[index].src} alt={images[index].alt} />}
      {area && !failed && (
        <div
          className={`liquid-still ${moving ? "liquid-hidden" : ""}`}
          style={{ left: area.left, top: area.top, right: area.right, bottom: area.bottom }}
        >
          <img
            src={images[index].src}
            alt={images[index].alt}
            onLoad={(event) => setRatio(event.target.naturalWidth / event.target.naturalHeight)}
            style={{ width: Math.min(area.room[0], area.room[1] * ratio) }}
          />
        </div>
      )}
    </div>
  );
}

export default Liquid;
