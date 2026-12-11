import { useEffect, useRef } from "react";
import { useInView } from "framer-motion";
import Matter from "matter-js";
import "./Pit.css";

const { Bodies, Body, Composite, Engine } = Matter;

const terrain = (points, width, height) =>
  points.slice(1).map(([x2, y2], i) => {
    const [x1, y1] = points[i];
    const ax = (x1 / 1000) * width;
    const ay = (y1 / 400) * height;
    const bx = (x2 / 1000) * width;
    const by = (y2 / 400) * height;
    const length = Math.hypot(bx - ax, by - ay);
    const nx = -(by - ay) / length;
    const ny = (bx - ax) / length;
    return Bodies.rectangle((ax + bx) / 2 + nx * 30, (ay + by) / 2 + ny * 30, length + 4, 60, {
      isStatic: true,
      angle: Math.atan2(by - ay, bx - ax),
    });
  });

function Pit({ items, className = "", ground, gravity = 1, round = false, boxed = false }) {
  const pitRef = useRef(null);
  const nodes = useRef({});
  const world = useRef(null);
  const inView = useInView(pitRef, { amount: 0.2 });
  const float = gravity === 0;

  useEffect(() => {
    if (!inView) return;
    const pit = pitRef.current;

    if (!world.current) {
      const width = pit.offsetWidth;
      const height = pit.offsetHeight;
      const engine = Engine.create();
      engine.gravity.y = gravity;
      const walls = [
        Bodies.rectangle(width / 2, height + 50, width * 2, 100, { isStatic: true }),
        Bodies.rectangle(-50, height / 2 - 800, 100, height + 1800, { isStatic: true }),
        Bodies.rectangle(width + 50, height / 2 - 800, 100, height + 1800, { isStatic: true }),
      ];
      if (float || boxed) walls.push(Bodies.rectangle(width / 2, -50, width * 2, 100, { isStatic: true }));
      if (ground) walls.push(...terrain(ground, width, height));
      Composite.add(engine.world, walls);
      world.current = { engine, bodies: {}, grab: null, frame: 0, count: 0, width, height };
    }

    const add = (key, node) => {
      const { engine, bodies, width, height } = world.current;
      const i = world.current.count++;
      const x = node.dataset.x ? Number(node.dataset.x) : width * 0.12 + ((i * 131) % (width * 0.76));
      const y = node.dataset.y
        ? Number(node.dataset.y)
        : float
          ? height * (0.12 + ((i * 47) % 30) / 100)
          : boxed
            ? node.offsetHeight / 2 + 4
            : -60 - i * 60;
      const options = {
        restitution: float ? 0.9 : 0.45,
        friction: 0.25,
        frictionAir: float ? 0.012 : 0.01,
        angle: ((i * 37) % 40) / 100 - 0.2,
      };
      const body = round
        ? Bodies.circle(x, y, node.offsetWidth / 2, options)
        : Bodies.rectangle(x, y, node.offsetWidth, node.offsetHeight, {
            ...options,
            chamfer: { radius: Math.min(node.offsetHeight, node.offsetWidth) / 2 - 2 },
          });
      if (float) Body.setVelocity(body, { x: Math.cos(i * 2.4) * 1.6, y: Math.sin(i * 2.4) * 1.2 });
      bodies[key] = body;
      Composite.add(engine.world, body);
    };

    const tick = () => {
      const { engine, bodies, grab } = world.current;
      Object.entries(nodes.current).forEach(([key, node]) => {
        if (node && !bodies[key]) add(key, node);
      });
      if (float) {
        Object.entries(bodies).forEach(([key, body]) => {
          if (grab?.key === key) return;
          if (body.speed < 0.8) {
            Body.applyForce(body, body.position, {
              x: (Math.random() - 0.5) * 0.0006 * body.mass,
              y: (Math.random() - 0.5) * 0.0006 * body.mass,
            });
          }
          Body.setAngle(body, body.angle * 0.985);
        });
      }
      if (boxed) {
        Object.entries(bodies).forEach(([key, body]) => {
          if (grab?.key !== key && Math.abs(body.angle) > 0.35) Body.setAngle(body, body.angle * 0.9);
        });
      }
      Engine.update(engine, 1000 / 60);
      Object.entries(bodies).forEach(([key, body]) => {
        const node = nodes.current[key];
        if (!node) return;
        node.style.transform = `translate(${body.position.x - node.offsetWidth / 2}px, ${body.position.y - node.offsetHeight / 2}px) rotate(${body.angle}rad)`;
      });
      world.current.frame = requestAnimationFrame(tick);
    };
    world.current.frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(world.current.frame);
  }, [inView, ground, gravity, float, round, boxed]);

  const pointer = (e) => {
    const box = pitRef.current.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };

  const onGrab = (e, key) => {
    const body = world.current?.bodies[key];
    if (!body) return;
    const point = pointer(e);
    world.current.grab = { key, dx: body.position.x - point.x, dy: body.position.y - point.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onMove = (e, key) => {
    const grab = world.current?.grab;
    if (!grab || grab.key !== key) return;
    const body = world.current.bodies[key];
    const point = pointer(e);
    const next = { x: point.x + grab.dx, y: point.y + grab.dy };
    Body.setVelocity(body, { x: next.x - body.position.x, y: next.y - body.position.y });
    Body.setPosition(body, next);
  };

  const onDrop = (key) => {
    if (world.current?.grab?.key === key) world.current.grab = null;
  };

  return (
    <div className={`pit ${className}`} ref={pitRef}>
      {ground && (
        <svg className="pit-ground" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
          <path d={`M${ground.map((point) => point.join(" ")).join(" L")} L1000 400 L0 400 Z`} />
        </svg>
      )}
      {items.map((item) => (
        <div
          key={item.key}
          ref={(node) => (nodes.current[item.key] = node)}
          className={`pit-item ${item.className || ""}`}
          style={item.style}
          data-x={item.x}
          data-y={item.y}
          onPointerDown={(e) => onGrab(e, item.key)}
          onPointerMove={(e) => onMove(e, item.key)}
          onPointerUp={() => onDrop(item.key)}
          onPointerCancel={() => onDrop(item.key)}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}

export default Pit;
