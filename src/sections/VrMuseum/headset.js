import * as THREE from "three";
import { colors } from "./paint";

export const hasHeadset = async () => {
  if (!navigator.xr || !window.isSecureContext) return false;
  try {
    return await navigator.xr.isSessionSupported("immersive-vr");
  } catch {
    return false;
  }
};

const handModel = () => {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.018, 0.1, 6, 18),
    new THREE.MeshLambertMaterial({ color: colors.smoothie, transparent: true }),
  );
  body.rotation.x = Math.PI / 2;
  body.position.z = 0.04;
  const tip = new THREE.Mesh(
    new THREE.SphereGeometry(0.012, 16, 8),
    new THREE.MeshBasicMaterial({ color: colors.milkshake, toneMapped: false, transparent: true }),
  );
  body.renderOrder = 66;
  tip.renderOrder = 66;
  tip.position.z = -0.025;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.034, 0.005, 10, 36),
    new THREE.MeshLambertMaterial({ color: colors.milkshake, transparent: true }),
  );
  ring.position.set(0, 0.004, -0.02);
  ring.rotation.x = 0.5;
  ring.renderOrder = 66;
  group.add(body, tip, ring);
  return group;
};

export function createHeadset(renderer, player, scene) {
  renderer.xr.enabled = true;
  renderer.xr.setReferenceSpaceType("local-floor");
  renderer.xr.cameraAutoUpdate = false;
  renderer.xr.setFoveation(1);

  const presses = [];

  const hands = [0, 1].map((i) => {
    const ray = renderer.xr.getController(i);
    const grip = renderer.xr.getControllerGrip(i);
    grip.add(handModel());
    const line = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0025, 0.0025, 1, 6, 1, true).translate(0, 0.5, 0).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: colors.milkshake, transparent: true, opacity: 0.8, toneMapped: false }),
    );
    line.renderOrder = 65;
    ray.add(line);
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.018, 16, 8),
      new THREE.MeshBasicMaterial({ color: colors.cream, toneMapped: false, depthTest: false, transparent: true }),
    );
    dot.renderOrder = 70;
    dot.visible = false;
    scene.add(dot);
    const hand = { ray, grip, line, dot, source: null, side: "", pressing: false, last: {}, target: null };
    ray.addEventListener("connected", (e) => {
      hand.source = e.data;
      hand.side = e.data.handedness;
      ray.visible = true;
      grip.visible = true;
    });
    ray.addEventListener("disconnected", () => {
      hand.source = null;
      ray.visible = false;
      grip.visible = false;
      dot.visible = false;
    });
    ray.addEventListener("selectstart", () => (hand.pressing = true));
    ray.addEventListener("selectend", () => (hand.pressing = false));
    ray.addEventListener("select", () => presses.push(hand));
    ray.visible = false;
    grip.visible = false;
    player.add(ray, grip);
    return hand;
  });

  const stick = (side) => {
    const hand = hands.find((item) => item.source && item.side === side);
    const pad = hand && hand.source.gamepad;
    if (!pad) return { x: 0, y: 0 };
    const x = pad.axes.length > 2 ? pad.axes[2] : pad.axes[0] || 0;
    const y = pad.axes.length > 3 ? pad.axes[3] : pad.axes[1] || 0;
    return { x: Math.abs(x) > 0.15 ? x : 0, y: Math.abs(y) > 0.15 ? y : 0 };
  };

  const pressed = (index) => {
    let found = false;
    hands.forEach((hand) => {
      const pad = hand.source && hand.source.gamepad;
      const now = !!(pad && pad.buttons[index] && pad.buttons[index].pressed);
      if (now && !hand.last[index]) found = true;
      hand.last[index] = now;
    });
    return found;
  };

  const buzz = (hand, strength = 0.25, time = 18) => {
    const pad = hand.source && hand.source.gamepad;
    const motor = pad && pad.hapticActuators && pad.hapticActuators[0];
    if (motor && motor.pulse) motor.pulse(strength, time).catch(() => {});
  };

  const enter = async () => {
    const session = await navigator.xr.requestSession("immersive-vr", {
      optionalFeatures: ["local-floor", "bounded-floor", "hand-tracking"],
    });
    await renderer.xr.setSession(session);
    return session;
  };

  const leave = () => {
    const session = renderer.xr.getSession();
    if (session) return session.end().catch(() => {});
    return Promise.resolve();
  };

  return {
    hands,
    presses,
    stick,
    menuPressed: () => pressed(5),
    buzz,
    enter,
    leave,
  };
}
