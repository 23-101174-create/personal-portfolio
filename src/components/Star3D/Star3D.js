import { useEffect, useRef } from "react";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const makeShape = () => {
  const shape = new THREE.Shape();
  const steps = 240;
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    const wave = (1 + Math.cos(angle * 7)) / 2;
    const radius = 0.7 + 0.44 * Math.pow(wave, 1.2);
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  return shape;
};

function Star3D({ progress, className = "" }) {
  const boxRef = useRef(null);

  useEffect(() => {
    const box = boxRef.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    box.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 6.2);

    const extruded = new THREE.ExtrudeGeometry(makeShape(), {
      depth: 0.25,
      bevelEnabled: true,
      bevelThickness: 0.45,
      bevelSize: 0.28,
      bevelSegments: 24,
      curveSegments: 64,
    });
    extruded.deleteAttribute("normal");
    extruded.deleteAttribute("uv");
    const geometry = mergeVertices(extruded, 0.001);
    extruded.dispose();
    geometry.center();
    geometry.computeVertexNormals();

    const material = new THREE.MeshPhysicalMaterial({
      color: "#f2b8d1",
      roughness: 0.62,
      clearcoat: 0.35,
      clearcoatRoughness: 0.55,
      sheen: 0.8,
      sheenRoughness: 0.7,
      sheenColor: new THREE.Color("#f1edc9"),
    });
    const star = new THREE.Mesh(geometry, material);
    scene.add(star);

    scene.add(new THREE.HemisphereLight("#fff4ea", "#5a2a2a", 1.5));
    const key = new THREE.DirectionalLight("#fff3e6", 2.1);
    key.position.set(-3, 4, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight("#741e31", 1.6);
    rim.position.set(4, -2, -3);
    scene.add(rim);

    const resize = () => {
      const width = box.clientWidth;
      const height = box.clientHeight;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(box);

    let visible = false;
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    seen.observe(box);

    let raf = 0;
    let spin = 0;
    const render = (time) => {
      raf = requestAnimationFrame(render);
      if (!visible) return;
      const p = progress ? progress.get() : 0;
      spin += (p - spin) * 0.08;
      star.rotation.y = spin * Math.PI * 3 + Math.sin(time / 1400) * 0.15;
      star.rotation.x = Math.sin(spin * Math.PI) * 0.7 + Math.cos(time / 1700) * 0.08;
      star.rotation.z = spin * 1.2;
      star.position.y = Math.sin(time / 1000) * 0.06;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      seen.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progress]);

  return <div className={className} ref={boxRef} />;
}

export default Star3D;
