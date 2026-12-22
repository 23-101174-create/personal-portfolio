import * as THREE from "three";
import { loadImage, toTexture } from "./paint";
import carDisplay from "../../assets/vr/car-display.png";
import carScreen from "../../assets/vr/car-screen.webp";

const hello = { wide: 0.47, side: 0.027 };

const look = {
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D design;
    uniform sampler2D welcome;
    uniform vec4 designSpot;
    uniform vec4 welcomeSpot;
    uniform float ratio;
    uniform float home;
    uniform float dial;
    varying vec2 vUv;
    void main() {
      vec2 spot = (vUv - designSpot.xy) / designSpot.zw;
      vec3 art = texture2D(design, spot).rgb;
      float trail = 0.0;
      for (int i = 0; i < 2; i++) {
        vec2 away = (spot - vec2(i == 0 ? 0.113 : 0.387, 0.511)) * vec2(ratio, 1.0);
        float gap = length(away);
        float turn = fract(atan(-away.x, -away.y) / 6.28318 + 1.0);
        trail += exp(-pow((turn - dial * 1.12 + 0.05) * 14.0, 2.0)) * smoothstep(0.338, 0.33, gap) * smoothstep(0.186, 0.196, gap);
      }
      art *= 1.0 + trail * smoothstep(0.0, 0.1, dial) * (1.0 - smoothstep(0.85, 1.0, dial));
      vec2 place = (vUv - welcomeSpot.xy) / welcomeSpot.zw;
      float low = mix(0.16, 0.02, smoothstep(0.42, 0.52, place.x));
      float soft = smoothstep(0.0, 0.13, place.x) * smoothstep(1.0, 0.93, place.x) * smoothstep(0.0, low, place.y) * smoothstep(1.0, 0.8, place.y);
      vec3 night = texture2D(design, vec2(0.5, 0.5)).rgb;
      vec3 hello = mix(night, texture2D(welcome, place).rgb, soft);
      gl_FragColor = vec4(spot.x < 0.5 ? art : mix(hello, art, home), 1.0);
      #include <colorspace_fragment>
    }
  `,
};

export const createScreen = ({ wide, high, low, keep }) => {
  const show = { home: { value: 0 }, dial: { value: 0 } };
  const uniforms = {
    design: { value: null },
    welcome: { value: null },
    designSpot: { value: new THREE.Vector4(0, 0, 1, 1) },
    welcomeSpot: { value: new THREE.Vector4(0, 0, 1, 1) },
    ratio: { value: 1 },
    ...show,
  };
  const material = keep(new THREE.ShaderMaterial({ ...look, uniforms, side: THREE.DoubleSide }));

  const load = async () => {
    const [design, welcome] = await Promise.all([loadImage(carDisplay, 2048), loadImage(carScreen, 1150)]);
    if (!design || !welcome) return;
    const ratio = design.width / design.height;
    const tall = (hello.wide * wide * welcome.height) / welcome.width / high;
    uniforms.ratio.value = ratio;
    uniforms.designSpot.value.set(0, low / high, 1, wide / ratio / high);
    uniforms.welcomeSpot.value.set(1 - hello.wide - hello.side, (1 - tall) / 2, hello.wide, tall);
    Object.entries({ design, welcome }).forEach(([name, art]) => {
      const texture = keep(toTexture(art));
      texture.anisotropy = 8;
      uniforms[name].value = texture;
    });
  };

  return { material, show, load };
};
