// Hydraulic piston: a member with a driven target length (0.6x–1.55x rest).
export function createPiston(aId, bId, rest) {
  return {
    id: 'p' + aId + '-' + bId + '-' + Math.floor(rest),
    a: aId, b: bId,
    part: 'piston',
    kind: 'piston',
    rest,
    target: rest,
    extend: 1.0,
    breakForce: 3200,
    stiffness: 0.95,
    mass: 1.8,
    stress: 0,
    broken: false,
    slack: false,
    heat: 0,
  };
}

export function setPistonExtend(p, extend, speed) {
  // extend: 0.6 .. 1.55 target ratio. speed lerps toward it.
  const target = Math.max(0.6, Math.min(1.55, extend));
  p.extend += (target - p.extend) * (speed || 0.2);
  p.target = p.rest * p.extend;
}

export function solvePiston(p, nodes) {
  const a = nodes.get(p.a), b = nodes.get(p.b);
  if (!a || !b || p.broken) return 0;
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 0.0001;
  const diff = len - p.target;
  const strain = diff / p.rest;
  const k = p.stiffness * 0.9;
  const off = (diff / len) * k;
  const wa = a.pinned ? 0 : 1 / a.mass;
  const wb = b.pinned ? 0 : 1 / b.mass;
  const sum = wa + wb;
  if (sum === 0) return Math.abs(strain);
  if (!a.pinned) { a.x += dx * off * (wa / sum); a.y += dy * off * (wa / sum); }
  if (!b.pinned) { b.x -= dx * off * (wb / sum); b.y -= dy * off * (wb / sum); }
  return Math.abs(strain);
}
