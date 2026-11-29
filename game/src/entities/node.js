// Point-mass node. Verlet integration: x,y current; px,py previous; pinned anchors.
let nextId = 1;

export function createNode(x, y, opts) {
  const o = opts || {};
  return {
    id: nextId++,
    x, y, px: x, py: y,
    pinned: !!o.pinned,
    mass: o.mass || 1,
    radius: o.radius || 5,
    stress: 0,
    broken: false,
    isAnchor: !!o.isAnchor,
    label: o.label || '',
  };
}

export function resetNodeIds() { nextId = 1; }

export function nodeVelocity(n, dt) {
  return { vx: (n.x - n.px) / dt, vy: (n.y - n.py) / dt };
}

export function integrateNode(n, dt, gravity, damping, accelX, accelY) {
  if (n.pinned || n.broken) { n.px = n.x; n.py = n.y; return; }
  const vx = (n.x - n.px) * damping;
  const vy = (n.y - n.py) * damping;
  const nx = n.x + vx + (accelX || 0) * dt * dt;
  const ny = n.y + vy + (gravity + (accelY || 0)) * dt * dt;
  n.px = n.x; n.py = n.y;
  n.x = nx; n.y = ny;
  if (!Number.isFinite(n.x) || !Number.isFinite(n.y)) {
    n.x = n.px; n.y = n.py;
  }
}

export function clampNodeSpeed(n, dt, maxSpeed) {
  const vx = (n.x - n.px) / dt;
  const vy = (n.y - n.py) / dt;
  const s = Math.hypot(vx, vy);
  if (s > maxSpeed) {
    const k = maxSpeed / s;
    n.x = n.px + vx * k * dt;
    n.y = n.py + vy * k * dt;
  }
}
