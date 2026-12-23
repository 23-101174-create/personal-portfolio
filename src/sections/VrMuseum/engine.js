import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createWorld } from "./world";
import { createCabin } from "./cabin";
import { createHeadset } from "./headset";
import { createBoard, createExitButton, createLabel, createMenu, createMenuButton, createSkip, menuSize } from "./panels";
import { createSound } from "./sound";
import { wings, works } from "./exhibit";
import { canStand, findPath, halls, laneFrames, placeOf, rims, slide, wingAngles } from "./plan";
import { createStep } from "./floor";
import { colors, loadFonts, vignetteTexture } from "./paint";

const speeds = [1.3, 2.1, 3];
const eye = 1.6;

export function createMuseum({ canvas, calm, small, flat, hooks }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
  const camera = new THREE.PerspectiveCamera(62, 1, 0.05, 90);
  const player = new THREE.Group();
  player.add(camera);
  camera.position.y = eye;

  const max = small ? 640 : 1024;
  const world = createWorld({ calm, max, upload: (texture) => renderer.initTexture(texture) });
  const { scene, introLength } = world;
  scene.add(player);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04).texture;
  scene.environmentIntensity = 0.6;
  room.dispose();
  pmrem.dispose();
  const inside = createCabin({ renderer, calm });
  scene.add(inside.group);
  const sound = createSound();
  const xr = createHeadset(renderer, player, scene);

  const state = {
    phase: "idle",
    open: false,
    opening: 0,
    view: "main",
    location: "Welcome hall",
    sound: true,
    speed: 1,
    turn: 30,
    vignette: true,
    jump: false,
    presenting: false,
    seated: false,
  };

  const head = new THREE.Group();
  scene.add(head);
  const menu = createMenu(state);
  const opener = createMenuButton(state);
  const skip = createSkip();
  const exit = createExitButton();
  const label = createLabel();
  const board = createBoard({ max });
  label.mesh.visible = false;
  board.mesh.visible = false;
  skip.mesh.visible = false;
  menu.mesh.visible = false;
  opener.mesh.visible = false;
  exit.mesh.visible = false;
  scene.add(label.mesh, board.mesh);
  const hud = new THREE.Group();
  scene.add(hud);
  hud.add(menu.mesh, opener.mesh, skip.mesh, exit.mesh);

  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 9),
    new THREE.MeshBasicMaterial({ color: colors.bg, transparent: true, opacity: 0, depthTest: false, depthWrite: false }),
  );
  backdrop.position.z = -0.08;
  backdrop.renderOrder = 29;
  board.mesh.add(backdrop);

  const fade = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 16, 12),
    new THREE.MeshBasicMaterial({
      color: "#140a0a",
      side: THREE.BackSide,
      transparent: true,
      opacity: 0,
      depthTest: false,
    }),
  );
  fade.renderOrder = 50;
  const vignette = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 1.6),
    new THREE.MeshBasicMaterial({ map: vignetteTexture, transparent: true, opacity: 0, depthTest: false }),
  );
  vignette.position.z = -0.35;
  vignette.renderOrder = 45;
  head.add(fade, vignette);

  const marker = createStep(colors.cream, 0.74);
  const goal = createStep(colors.milkshake, 0.74);
  scene.add(marker, goal);

  const half = { x: 1, y: 1 };
  const resize = () => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    camera.aspect = clientWidth / clientHeight;
    camera.fov = camera.aspect < 1 ? 76 : 62;
    camera.updateProjectionMatrix();
    half.y = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    half.x = half.y * camera.aspect;
    if (!renderer.xr.isPresenting) renderer.setSize(clientWidth, clientHeight, false);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  const tell = (extra = {}) =>
    hooks.onState({
      phase: state.phase,
      location: state.location,
      sound: state.sound,
      presenting: state.presenting,
      seated: state.seated,
      ...extra,
    });

  const where = new THREE.Vector3();
  const look = new THREE.Vector3();
  const headSpot = () => camera.getWorldPosition(where);
  const headYaw = () => {
    camera.getWorldDirection(look);
    return Math.atan2(-look.x, -look.z);
  };

  const resting = small ? 0 : 0.55;
  let heading = resting;
  let pitch = 0;
  const velocity = new THREE.Vector2();
  let path = [];
  let facing = null;
  let stuck = 0;
  const halt = () => {
    path = [];
    facing = null;
    goal.visible = false;
  };

  const refresh = () => {
    player.updateMatrixWorld(true);
    if (renderer.xr.isPresenting) renderer.xr.updateCamera(camera);
  };

  const shift = (dx, dz) => {
    player.position.x += dx;
    player.position.z += dz;
  };

  const placeHead = (spot, yaw) => {
    velocity.set(0, 0);
    halt();
    if (renderer.xr.isPresenting) {
      refresh();
      const turn = yaw - headYaw();
      const before = headSpot().clone();
      player.rotation.y += turn;
      refresh();
      const after = headSpot();
      shift(before.x - after.x, before.z - after.z);
      refresh();
      const now = headSpot();
      shift(spot.x - now.x, spot.z - now.z);
    } else {
      player.position.set(spot.x, 0, spot.z);
      heading = yaw;
      pitch = 0;
    }
    refresh();
  };

  const tweens = [];
  const tween = (length, step, done) => tweens.push({ t: 0, length, step, done });

  let fading = false;
  let due = false;
  const fadeTo = (action) => {
    if (fading) return;
    fading = true;
    sound.move();
    tween(
      calm ? 0.12 : 0.22,
      (k) => (fade.material.opacity = k),
      () => {
        action();
        tween(
          calm ? 0.18 : 0.32,
          (k) => (fade.material.opacity = 1 - k),
          () => (fading = false),
        );
      },
    );
  };

  let anchor = 1;
  const summon = (soft = true) => {
    if (!renderer.xr.isPresenting) return;
    due = false;
    const settle = () => {
      refresh();
      const yaw = headYaw();
      hud.position.copy(headSpot());
      hud.rotation.set(0, yaw, 0);
      raycaster.set(hud.position, new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)));
      const wall = state.seated ? null : raycaster.intersectObjects(world.solids, false)[0];
      hud.scale.setScalar(THREE.MathUtils.clamp(((wall ? wall.distance : 9) - 0.12) / 1.2, 0.45, 1));
    };
    const show = () => {
      settle();
      tween(calm ? 0.01 : 0.24, (k) => (anchor = k));
    };
    if (soft && !calm) tween(0.14, (k) => (anchor = Math.min(anchor, 1 - k)), show);
    else show();
  };
  const reachable = () => {
    if (hud.position.distanceTo(headSpot()) > 0.7) return false;
    const gap = headYaw() - hud.rotation.y;
    return Math.cos(gap) > 0.8;
  };

  const { cabin } = world;
  let before = null;

  const stand = () => {
    if (!state.seated) return;
    state.seated = false;
    player.position.y = 0;
    inside.leave();
    world.museum.visible = true;
    showMenu();
    tell();
  };

  const takeSeat = () => {
    placeHead(inside.view, 0);
    if (!renderer.xr.isPresenting) {
      heading = small ? -0.45 : -0.17;
      pitch = 0.23;
    }
    player.position.y += inside.view.y - headSpot().y;
    refresh();
  };

  const sitDown = async () => {
    if (state.seated) return;
    await inside.load();
    fadeTo(() => {
      before = { spot: headSpot().clone(), yaw: renderer.xr.isPresenting ? headYaw() : heading };
      state.seated = true;
      world.museum.visible = false;
      inside.enter();
      takeSeat();
      showMenu();
      summon(false);
      tell();
    });
  };

  const getUp = () =>
    fadeTo(() => {
      if (!state.seated) return;
      stand();
      placeHead(before.spot, before.yaw);
      summon(false);
    });

  const spawn = () => {
    stand();
    placeHead(new THREE.Vector3(0, 0, !renderer.xr.isPresenting && camera.aspect < 1 ? 1.3 : 0), 0);
    summon(false);
  };

  const goWing = (wing) => {
    stand();
    const spot = laneFrames[wing].move(halls[wing].reach - rims[wing] + 0.6, 0);
    placeHead(spot, -wingAngles[wing]);
    summon(false);
  };

  const showMenu = () => {
    const on = state.phase !== "idle" && !flat;
    menu.mesh.visible = on && (state.open || state.opening > 0);
    opener.mesh.visible = on && !state.open && state.opening <= 0 && !(boardOpen && renderer.xr.isPresenting);
    exit.mesh.visible = on && state.seated;
  };

  const resetPlace = () => {
    if (state.seated) {
      takeSeat();
      summon(false);
      return;
    }
    const spot = headSpot();
    const place = placeOf(spot.x, spot.z);
    if (place === null) spawn();
    else goWing(place);
  };

  const setMenu = (open) => {
    if (state.open !== open) sound[open ? "open" : "close"]();
    state.open = open;
    showMenu();
    if (!open) state.view = "main";
    tween(calm ? 0.01 : 0.26, (k) => {
      state.opening = open ? k : 1 - k;
      menu.redraw();
      showMenu();
    });
  };

  let boardOpen = false;
  let size = 1;
  const placeBoard = () => {
    refresh();
    const spot = headSpot().clone();
    if (renderer.xr.isPresenting) {
      const yaw = headYaw();
      const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
      raycaster.set(spot, forward);
      const ahead = raycaster.intersectObjects(world.solids, false)[0];
      const gap = state.seated ? 0.85 : THREE.MathUtils.clamp((ahead ? ahead.distance : 9) - 0.2, 0.85, 1.7);
      size = gap / 1.7;
      board.mesh.position.copy(spot).addScaledVector(forward, gap);
      board.mesh.position.y = THREE.MathUtils.clamp(spot.y - 0.08 * size, 0.6, 1.9);
      board.mesh.rotation.set(0, yaw, 0);
    } else {
      size = 1;
      const distance = Math.max(1.8 / (0.84 * 2 * half.x), 1.055 / (0.76 * 2 * half.y));
      camera.getWorldDirection(look);
      board.mesh.position.copy(spot).addScaledVector(look, distance);
      board.mesh.quaternion.copy(camera.getWorldQuaternion(new THREE.Quaternion()));
    }
  };

  const showBoard = () => {
    board.redraw();
    if (boardOpen) return;
    boardOpen = true;
    if (state.open) setMenu(false);
    halt();
    placeBoard();
    showMenu();
    board.mesh.visible = true;
    label.mesh.visible = false;
    world.hover(null);
    tween(calm ? 0.01 : 0.3, (k) => {
      board.mesh.material.opacity = k;
      backdrop.material.opacity = k * 0.78;
      board.mesh.scale.setScalar(size * (0.94 + 0.06 * k));
    });
  };

  const hideBoard = () => {
    if (!boardOpen) return;
    boardOpen = false;
    showMenu();
    sound.close();
    tween(
      calm ? 0.01 : 0.22,
      (k) => {
        board.mesh.material.opacity = 1 - k;
        backdrop.material.opacity = (1 - k) * 0.78;
      },
      () => {
        if (!boardOpen) board.mesh.visible = false;
      },
    );
  };

  let pulse = null;
  const openWork = (index, from = null) => {
    const work = works[(index + works.length) % works.length];
    pulse = { index: work.index, t: 0 };
    sound.open();
    if (flat) {
      tell({ work });
      return;
    }
    board.state.mode = "project";
    board.state.work = work;
    board.state.image = 0;
    board.state.from = from;
    showBoard();
  };

  const openIndex = () => {
    sound.open();
    board.state.mode = "index";
    board.state.tab = Math.max(
      0,
      wings.findIndex((wing) => wing.name === state.location),
    );
    showBoard();
  };

  let introTime = 0;
  const finishIntro = () => {
    if (state.phase !== "intro") return;
    introTime = introLength;
    world.stage(introLength);
    state.phase = "explore";
    sound.explore();
    skip.mesh.visible = false;
    showMenu();
    summon(false);
    tell();
  };

  const startTour = (presenting) => {
    sound.start();
    state.presenting = presenting;
    opener.redraw();
    spawn();
    hideBoard();
    state.phase = "intro";
    sound.intro();
    introTime = 0;
    world.stage(0);
    skip.mesh.visible = true;
    state.open = false;
    state.opening = 0;
    state.view = "main";
    menu.redraw();
    showMenu();
    tell();
  };

  const stopTour = () => {
    boardOpen = false;
    board.mesh.visible = false;
    state.phase = "idle";
    state.open = false;
    state.opening = 0;
    showMenu();
    keys.clear();
    xr.presses.length = 0;
    sound.pause();
    world.hover(null);
    marker.visible = false;
    skip.mesh.visible = false;
    label.mesh.visible = false;
    world.stage(introLength);
    spawn();
    heading = resting;
    tell({ work: null });
  };

  const act = (id) => {
    if (!id) return;
    if (!["open", "close", "explore"].includes(id) && !id.startsWith("open-")) sound.click();
    if (state.phase === "intro" && !["open", "close", "skip", "sound", "places", "controls", "back", "portfolio", "exit"].includes(id)) finishIntro();
    else if (id === "open") setMenu(true);
    else if (id === "get-up") getUp();
    else if (id === "close" && boardOpen) hideBoard();
    else if (id === "close") setMenu(false);
    else if (id === "home" || id === "go-hall") fadeTo(spawn);
    else if (id === "reset") fadeTo(resetPlace);
    else if (id === "explore") openIndex();
    else if (id === "places" || id === "controls") {
      state.view = id;
      menu.redraw();
    } else if (id === "back" && boardOpen) {
      board.state.mode = "index";
      board.redraw();
    } else if (id === "back") {
      state.view = "main";
      menu.redraw();
    } else if (id.startsWith("go-")) fadeTo(() => goWing(Number(id.slice(3))));
    else if (id === "sound") {
      state.sound = sound.toggle();
      menu.redraw();
      tell();
    } else if (id === "speed") {
      state.speed = (state.speed + 1) % speeds.length;
      menu.redraw();
    } else if (id === "turn") {
      state.turn = state.turn === 30 ? 45 : 30;
      menu.redraw();
    } else if (id === "travel") {
      state.jump = !state.jump;
      menu.redraw();
    } else if (id === "vignette") {
      state.vignette = !state.vignette;
      menu.redraw();
    } else if (id === "portfolio") {
      xr.leave().then(() => hooks.onLeave("home"));
    } else if (id === "exit") {
      if (state.presenting) xr.leave();
      else stopTour();
    } else if (id === "skip") finishIntro();
    else if (id === "prev" || id === "next") {
      openWork(board.state.work.index + (id === "next" ? 1 : -1), board.state.from);
    } else if (id === "image-prev" || id === "image-next") {
      const count = board.state.work.images.length;
      board.state.image = (board.state.image + (id === "image-next" ? 1 : -1) + count) % count;
      board.redraw();
    } else if (id.startsWith("image-")) {
      board.state.image = Number(id.slice(6));
      board.redraw();
    } else if (id.startsWith("tab-")) {
      board.state.tab = Number(id.slice(4));
      board.redraw();
    } else if (id.startsWith("open-")) openWork(Number(id.slice(5)), "index");
  };

  const raycaster = new THREE.Raycaster();
  raycaster.far = 40;

  const pick = () => {
    const panels = [menu, opener, exit, skip, board].filter((panel) => panel.mesh.visible);
    const hits = raycaster.intersectObjects(
      panels.map((panel) => panel.mesh),
      false,
    );
    for (const hit of hits) {
      const id = hit.object.userData.panel.hit(hit.uv);
      if (id !== null) return { panel: hit.object.userData.panel, id, point: hit.point };
    }
    if (boardOpen || state.phase !== "explore") return null;
    if (state.seated) {
      const ignition = raycaster.intersectObject(inside.press, false)[0];
      if (ignition) return { start: inside.press, point: ignition.point };
      const screen = raycaster.intersectObject(inside.glass, false)[0];
      return screen ? { work: cabin.work, art: inside.glass, point: screen.point } : null;
    }
    const start = raycaster.intersectObject(cabin.press, false)[0];
    const chair = raycaster.intersectObjects(cabin.parts, false)[0];
    const found = raycaster.intersectObjects([...world.arts, ...world.solids, world.floor], false);
    const blocked = world.solids.includes(found[0]?.object);
    if (start && !blocked && !(chair && chair.distance < start.distance)) return { start: cabin.press, point: start.point };
    if (chair && !blocked) return { seat: cabin.place, art: cabin.parts[0], point: chair.point };
    for (const hit of found) {
      const work = world.pickArt(hit);
      if (work) return { work, art: hit.object.userData.main, point: hit.point };
      if (hit.object === world.floor) {
        const view = world.viewAt(hit.point);
        return { floor: view ? view.spot : hit.point, view, point: hit.point, ok: canStand(hit.point.x, hit.point.z) };
      }
      return null;
    }
    return null;
  };

  let lastLabel = null;
  const showHover = (target) => {
    const work = target && target.work;
    const chair = target && target.seat;
    const view = target && target.view;
    const shown = work || (view && view.work);
    world.hover(shown && !state.seated ? shown.index : null, target && target.art);
    const titled = work && (work.wing === 1 || work.wing === 2);
    if ((!work && !chair && !view) || titled || flat || state.seated) {
      label.mesh.visible = false;
      lastLabel = null;
      return;
    }
    if (lastLabel !== (work || chair || view)) {
      if (view) label.show(view.work.title, state.jump ? "Press to stand here" : "Press to walk here");
      else if (work) label.show(work.title, `${work.category}   ·   press to open`);
      else label.show("Take the Driver's Seat", "Sit inside and start the engine");
      lastLabel = work || chair || view;
    }
    const eyeSpot = headSpot().clone();
    if (view) {
      label.mesh.position.set(view.spot.x, 0.5, view.spot.z);
      label.mesh.lookAt(eyeSpot);
      label.mesh.scale.setScalar(THREE.MathUtils.clamp(eyeSpot.distanceTo(view.spot) / 2.6, 0.9, 2.4));
      label.mesh.visible = true;
      return;
    }
    const spot = target.art.getWorldPosition(new THREE.Vector3());
    const toward = eyeSpot.clone().sub(spot).setY(0).normalize();
    label.mesh.position.copy(spot).addScaledVector(toward, 0.3);
    label.mesh.position.y += target.art.geometry.parameters.height / 2 + 0.14;
    label.mesh.lookAt(eyeSpot);
    label.mesh.scale.setScalar(THREE.MathUtils.clamp(eyeSpot.distanceTo(spot) / 2.4, 1, 3.2));
    label.mesh.visible = true;
  };

  const hoverPanels = (target) => {
    [menu, opener, exit, skip, board].forEach((panel) => panel.setHover(target && target.panel === panel ? target.id || null : null));
  };

  const walkTo = ({ floor, view }) => {
    const spot = floor.clone().setY(0);
    const from = headSpot().clone();
    if (state.jump) {
      fadeTo(() => {
        placeHead(spot, renderer.xr.isPresenting ? headYaw() : heading);
      });
      return;
    }
    const found = findPath(from, spot);
    if (!found) return;
    path = found;
    stuck = 0;
    facing = view ? view.turn : null;
    goal.position.set(spot.x, 0.021, spot.z);
    goal.rotation.y = view ? view.turn : Math.atan2(from.x - spot.x, from.z - spot.z);
    goal.visible = true;
    sound.move();
  };

  const choose = (target) => {
    if (!target) {
      halt();
      return;
    }
    if (target.panel) {
      if (!target.id) return;
      target.panel.flash(target.id);
      act(target.id);
      return;
    }
    if (target.start) {
      sound.click();
      sound.engine();
      (state.seated ? inside : cabin).start();
      return;
    }
    if (target.seat) sitDown();
    else if (target.work) openWork(target.work.index);
    else if (target.floor && target.ok) walkTo(target);
    else halt();
  };

  const mouse = { x: null, y: null, drag: null };
  const pointer = new THREE.Vector2();
  const mouseTarget = () => {
    if (mouse.x === null) return null;
    const area = canvas.getBoundingClientRect();
    pointer.set(((mouse.x - area.left) / area.width) * 2 - 1, 1 - ((mouse.y - area.top) / area.height) * 2);
    raycaster.setFromCamera(pointer, camera);
    return pick();
  };

  const keys = new Set();
  const keyMap = {
    KeyW: "up",
    ArrowUp: "up",
    KeyS: "down",
    ArrowDown: "down",
    KeyA: "left",
    KeyD: "right",
    ArrowLeft: "turnLeft",
    ArrowRight: "turnRight",
  };

  const desk = {
    down: (e) => {
      if (state.phase === "idle") return;
      canvas.setPointerCapture(e.pointerId);
      mouse.drag = { x: e.clientX, y: e.clientY, far: 0 };
    },
    move: (e) => {
      if (e.pointerType === "mouse") {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      }
      if (!mouse.drag) return;
      const dx = e.clientX - mouse.drag.x;
      const dy = e.clientY - mouse.drag.y;
      mouse.drag = { x: e.clientX, y: e.clientY, far: mouse.drag.far + Math.hypot(dx, dy) };
      if (mouse.drag.far > 6) {
        heading += dx * 0.0042;
        pitch = THREE.MathUtils.clamp(pitch + dy * 0.0032, -1.1, 1.1);
        facing = null;
      }
    },
    up: (e) => {
      if (state.phase === "explore" && mouse.drag && mouse.drag.far <= 6) {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        choose(mouseTarget());
        if (e.pointerType !== "mouse") mouse.x = null;
      }
      mouse.drag = null;
    },
    leave: () => {
      mouse.x = null;
    },
    key: (e, down) => {
      if (state.phase === "intro" && down && ["Escape", "Space", "Enter"].includes(e.code)) {
        finishIntro();
        return;
      }
      if (state.phase !== "explore") return;
      if (down && e.code === "Escape") {
        if (boardOpen) hideBoard();
        else if (state.open) setMenu(false);
        else if (state.seated) getUp();
        return;
      }
      if (down && e.code === "KeyM" && !flat) {
        setMenu(!state.open);
        return;
      }
      const name = keyMap[e.code];
      if (!name) return;
      e.preventDefault();
      if (down) keys.add(name);
      else keys.delete(name);
    },
    blur: () => keys.clear(),
  };

  const advance = (time) => {
    const from = headSpot().clone();
    const to = slide(from, from.x + velocity.x * time, from.z + velocity.y * time);
    if (to.x === from.x) velocity.x = 0;
    if (to.z === from.z) velocity.y = 0;
    shift(to.x - from.x, to.z - from.z);
    return velocity.length() / speeds[state.speed];
  };

  const move = (time, forward, aside) => {
    const yaw = renderer.xr.isPresenting ? headYaw() : heading;
    const speed = speeds[state.speed];
    const wantX = (-Math.sin(yaw) * forward + Math.cos(yaw) * aside) * speed;
    const wantZ = (-Math.cos(yaw) * forward - Math.sin(yaw) * aside) * speed;
    const k = 1 - Math.exp(-(forward || aside ? 7 : 10) * time);
    velocity.x += (wantX - velocity.x) * k;
    velocity.y += (wantZ - velocity.y) * k;
    if (velocity.lengthSq() < 0.0004 && !forward && !aside) {
      velocity.set(0, 0);
      return 0;
    }
    return advance(time);
  };

  const stroll = (time) => {
    const spot = headSpot();
    const gapTo = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
    if (path.length > 1 && gapTo(spot, path[0]) < 0.3) path.shift();
    const next = path[0];
    const gap = gapTo(spot, next);
    const left = path.slice(1).reduce((sum, stop, i) => sum + gapTo(path[i], stop), gap);
    if (left < 0.04) {
      const face = facing;
      halt();
      facing = face;
      velocity.set(0, 0);
      return 0;
    }
    const pace = Math.min(speeds[state.speed] * 0.85, Math.sqrt(2.2 * left));
    const change = new THREE.Vector2(((next.x - spot.x) / gap) * pace, ((next.z - spot.z) / gap) * pace).sub(velocity);
    velocity.add(change.clampLength(0, 2.6 * time));
    stuck = velocity.length() < 0.05 ? stuck + time : 0;
    if (stuck > 0.6) halt();
    return advance(time);
  };

  const turnTo = (want, time, grip) => {
    const diff = Math.atan2(Math.sin(want - heading), Math.cos(want - heading));
    heading += diff * (1 - Math.exp(-grip * time));
    return Math.abs(diff);
  };

  const snap = (angle) => {
    refresh();
    const before = headSpot().clone();
    player.rotation.y += angle;
    refresh();
    const after = headSpot();
    shift(before.x - after.x, before.z - after.z);
  };

  let turned = false;
  const vrInput = (time) => {
    const left = xr.stick("left");
    const right = xr.stick("right");
    if (left.x || left.y) halt();
    const still = boardOpen || fading || state.seated;
    const pace = still ? 0 : path.length ? stroll(time) : move(time, -left.y, left.x);
    if (Math.abs(right.x) > 0.7 && !turned && !fading) {
      turned = true;
      snap(THREE.MathUtils.degToRad(state.turn) * (right.x > 0 ? -1 : 1));
    }
    if (Math.abs(right.x) < 0.3) turned = false;
    if (xr.menuPressed()) {
      if (boardOpen) hideBoard();
      if (state.open && reachable()) setMenu(false);
      else {
        summon();
        if (!state.open) setMenu(true);
      }
    }
    if (due && !path.length && pace < 0.05) summon();
    return pace;
  };

  const deskInput = (time) => {
    const forward = (keys.has("up") ? 1 : 0) - (keys.has("down") ? 1 : 0);
    const aside = (keys.has("right") ? 1 : 0) - (keys.has("left") ? 1 : 0);
    const spin = (keys.has("turnLeft") ? 1 : 0) - (keys.has("turnRight") ? 1 : 0);
    heading += spin * time * 1.7;
    if (forward || aside || spin) halt();
    if (boardOpen || state.seated) return 0;
    if (path.length) {
      const spot = headSpot();
      if (Math.hypot(path[0].x - spot.x, path[0].z - spot.z) > 0.4) turnTo(Math.atan2(spot.x - path[0].x, spot.z - path[0].z), time, 3);
      else if (facing !== null) turnTo(facing, time, 3);
      return stroll(time);
    }
    if (facing !== null && turnTo(facing, time, 3.5) < 0.01) facing = null;
    return move(time, forward, aside);
  };

  const placeMenu = (distance, bottom, scale, lean) =>
    [
      [menu, menuSize.bar],
      [opener, menuSize.button],
    ].forEach(([panel, { h }]) => {
      const up = (h * scale) / 2;
      panel.mesh.scale.setScalar(scale);
      panel.mesh.rotation.set(-lean, 0, 0);
      panel.mesh.position.set(0, bottom + up * Math.cos(lean), -distance - up * Math.sin(lean));
      if (panel !== opener) return;
      const above = state.open || state.opening > 0 ? (menuSize.bar.h + 0.012) * scale : 0;
      exit.mesh.scale.setScalar(scale);
      exit.mesh.rotation.copy(opener.mesh.rotation);
      exit.mesh.position.copy(opener.mesh.position);
      if (above) exit.mesh.position.add(look.set(0, above * Math.cos(lean), -above * Math.sin(lean)));
      else exit.mesh.position.x = -0.23 * scale;
    });
  const placeHud = () => {
    camera.getWorldPosition(head.position);
    camera.getWorldQuaternion(head.quaternion);
    const presenting = renderer.xr.isPresenting;
    if (presenting) {
      placeMenu(0.85, state.seated ? -0.505 : -0.455, 0.85, 0.3);
      if (state.phase === "intro" && head.position.y > 0.4 && hud.position.distanceTo(head.position) > 0.7) summon(false);
      skip.mesh.position.set(0, -0.3, -0.88);
      skip.mesh.rotation.x = -0.3;
      skip.mesh.visible = state.phase === "intro" && !state.open && state.opening <= 0;
    } else {
      hud.position.copy(head.position);
      hud.quaternion.copy(head.quaternion);
      hud.scale.setScalar(1);
      const distance = 0.85;
      const unit = (2 * half.y * distance) / Math.max(1, canvas.clientHeight);
      const scale = Math.min(unit * 1080, (half.x * distance * 1.88) / menuSize.bar.w);
      placeMenu(distance, (state.phase === "intro" ? 124 : boardOpen ? 14 : 52) * unit - half.y * distance, scale, 0);
      skip.mesh.visible = false;
      anchor = 1;
    }
    const far = presenting && hud.position.distanceTo(head.position) > 1.5;
    [menu, opener, exit, skip].forEach(({ mesh }) => {
      mesh.material.depthTest = far;
      mesh.material.opacity = anchor;
    });
    head.updateMatrixWorld(true);
    hud.updateMatrixWorld(true);
  };

  const live = (target) => !!target && !!(target.panel || target.work || target.start || target.seat);

  const showStep = (target) => {
    if (!target || !target.floor || !target.ok) return;
    const spot = headSpot();
    marker.visible = true;
    marker.position.set(target.floor.x, 0.022, target.floor.z);
    marker.rotation.y = target.view ? target.view.turn : Math.atan2(spot.x - target.floor.x, spot.z - target.floor.z);
    marker.scale.setScalar((target.view ? 1.12 : 1) + (calm ? 0 : Math.sin(clock.getElapsed() * 4) * 0.03));
  };

  const aimHand = (hand) => {
    raycaster.ray.origin.setFromMatrixPosition(hand.ray.matrixWorld);
    raycaster.ray.direction.set(0, 0, -1).transformDirection(hand.ray.matrixWorld);
    const found = pick();
    const point = found && found.point;
    hand.line.scale.z = point ? raycaster.ray.origin.distanceTo(point) : 4;
    hand.line.material.color.set(live(found) ? colors.cream : colors.milkshake);
    hand.line.material.opacity = found && (!found.floor || found.ok) ? 0.9 : 0.35;
    hand.dot.visible = !!point;
    if (point) hand.dot.position.copy(point);
    const key = found ? (found.panel ? `ui-${found.id}` : found.work ? `w-${found.work.index}` : found.start ? "start" : found.seat ? "seat" : found.view ? `v-${found.view.work.index}` : "floor") : null;
    if (key && key !== hand.target && (live(found) || found.view)) xr.buzz(hand, 0.15, 12);
    hand.target = key;
    hand.found = found;
    showStep(found);
    return found;
  };

  const clock = new THREE.Timer();
  let lastPlace = null;
  const frame = (now) => {
    clock.update(now);
    const time = Math.min(clock.getDelta(), 0.05);
    refresh();

    for (let i = tweens.length - 1; i >= 0; i--) {
      const item = tweens[i];
      item.t += time;
      const k = Math.min(1, item.t / item.length);
      item.step(1 - Math.pow(1 - k, 3));
      if (k >= 1) {
        tweens.splice(i, 1);
        if (item.done) item.done();
      }
    }

    if (state.phase === "intro") {
      introTime += time;
      world.stage(introTime, renderer.xr.isPresenting || camera.aspect < 1 ? 1 : 0.8);
      sound.follow(introLength - introTime);
      if (introTime >= introLength) finishIntro();
    }

    let pace = 0;
    if (state.phase === "explore") pace = renderer.xr.isPresenting ? vrInput(time) : deskInput(time);
    else if (state.phase === "intro" && renderer.xr.isPresenting && xr.menuPressed()) finishIntro();

    if (!renderer.xr.isPresenting) {
      player.rotation.y = heading;
      camera.position.set(0, eye, 0);
      camera.rotation.set(-pitch, 0, 0);
    }
    refresh();
    placeHud();

    const spot = headSpot();
    world.warn(spot.x, spot.z, state.phase === "explore" && !state.seated);
    vignette.material.opacity = renderer.xr.isPresenting && state.vignette ? Math.min(0.85, pace * 0.85) : 0;

    const place = state.seated ? lastPlace : placeOf(spot.x, spot.z);
    if (place !== lastPlace) {
      lastPlace = place;
      due = path.length > 0 || velocity.lengthSq() > 0;
      state.location = place === null ? "Welcome hall" : wings[place].name;
      world.visit(place);
      menu.redraw();
      opener.redraw();
      tell();
    }

    let target = null;
    marker.visible = false;
    if (renderer.xr.isPresenting) {
      xr.hands.forEach((hand) => {
        if (!hand.source) return;
        const found = aimHand(hand);
        if (found && (!target || live(found))) target = found;
      });
      while (xr.presses.length) {
        const hand = xr.presses.shift();
        if (state.phase === "intro" && !(hand.found && hand.found.panel)) continue;
        choose(hand.found);
      }
    } else if (state.phase !== "idle") {
      target = mouseTarget();
      if (!flat) showStep(target);
      const ready = target && (target.panel ? target.id : live(target));
      canvas.style.cursor = ready ? "pointer" : target && target.floor && target.ok ? "crosshair" : "grab";
    }
    hoverPanels(target);
    showHover(target);
    [cabin.press, inside.press].forEach((item) => (item.userData.on = !!target && target.start === item));
    cabin.place.userData.on = !!(target && target.seat);

    if (pulse) {
      pulse.t += time;
      const art = world.arts.find((item) => item.userData.work.index === pulse.index);
      if (art) art.userData.size = 1.1;
      if (pulse.t > 0.25) pulse = null;
    }
    world.update(time);
    inside.update(time);
    renderer.render(scene, camera);
  };
  renderer.setAnimationLoop(frame);

  const sessionEnded = () => {
    state.presenting = false;
    heading = player.rotation.y;
    pitch = 0;
    xr.hands.forEach((hand) => (hand.dot.visible = false));
    resize();
    stopTour();
  };
  renderer.xr.addEventListener("sessionend", sessionEnded);

  const pageHidden = () => {
    if (renderer.xr.isPresenting) return;
    if (document.hidden) sound.pause();
    else if (state.phase !== "idle") sound.start();
  };
  document.addEventListener("visibilitychange", pageHidden);
  window.addEventListener("pagehide", sound.pause);

  loadFonts().then(() => {
    world.write();
    [menu, opener, exit, skip].forEach((panel) => panel.redraw());
    world.loadArt(() => hooks.onReady()).then(inside.load);
  });

  return {
    explore: () => startTour(false),
    wake: () => state.phase !== "idle" && sound.start(),
    enterVr: async () => {
      sound.start();
      await xr.enter();
      startTour(true);
    },
    act,
    openWork,
    closeWork: () => {
      sound.close();
      tell({ work: null });
    },
    skip: finishIntro,
    desk,
    dispose: () => {
      xr.leave();
      renderer.xr.removeEventListener("sessionend", sessionEnded);
      document.removeEventListener("visibilitychange", pageHidden);
      window.removeEventListener("pagehide", sound.pause);
      renderer.setAnimationLoop(null);
      observer.disconnect();
      sound.stop();
      [menu, opener, exit, skip, label, board].forEach((panel) => panel.dispose());
      inside.dispose();
      world.dispose();
      scene.environment.dispose();
      renderer.dispose();
    },
  };
}
