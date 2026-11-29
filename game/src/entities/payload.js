// Dynamic rigid-body payloads: boulders, carts, wrecking balls, barrels, crates, rigs.
import { payloadDef } from '../data/parts.js';

let nextId = 1;

export function createPayload(kind, x, y, opts) {
  const def = payloadDef(kind);
  const o = opts || {};
  return {
    id: nextId++,
    kind,
    x, y, px: x, py: y,
    vx: 0, vy: 0,
    radius: o.radius || def.radius,
    mass: def.mass,
    restitution: def.restitution,
    color: def.color,
    angle: 0,
    spin: 0,
    grounded: false,
    exploded: false,
    delivered: false,
    label: o.label || def.name,
    impact: 0,
    // Launch origin + lowest point, for flight telemetry (24 px = 1 m).
    x0: x, y0: y, minY: y,
  };
}

export function resetPayloadIds() { nextId = 1; }

export function integratePayload(p, dt, gravity, damping) {
  const vx = (p.x - p.px) * damping;
  const vy = (p.y - p.py) * damping;
  // Lift balloons are buoyant: they rise instead of falling.
  const g = p.kind === 'balloon' ? -gravity * 0.35 : gravity;
  const nx = p.x + vx;
  const ny = p.y + vy + g * dt * dt;
  p.px = p.x; p.py = p.y;
  p.x = nx; p.y = ny;
  p.vx = vx / dt; p.vy = vy / dt;
  p.angle += p.spin * dt;
  if (p.y < p.minY) p.minY = p.y;
  if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) { p.x = p.px; p.y = p.py; }
}

export function payloadSpeed(p) {
  return Math.hypot(p.vx, p.vy);
}
