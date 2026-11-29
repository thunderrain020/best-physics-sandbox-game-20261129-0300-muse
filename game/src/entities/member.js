// Structural member: beam / cable / spring connecting two nodes. Breakable.
import { partDef } from '../data/parts.js';

let nextId = 1;

export function createMember(aId, bId, partId, rest) {
  const def = partDef(partId);
  return {
    id: nextId++,
    a: aId, b: bId,
    part: partId,
    kind: def.kind,
    rest: rest || 0,
    breakForce: def.breakForce,
    stiffness: def.stiffness,
    mass: def.mass,
    stress: 0,
    broken: false,
    slack: false,
    heat: 0,
  };
}

export function resetMemberIds() { nextId = 1; }

export function memberLength(m, nodes) {
  const a = nodes.get(m.a), b = nodes.get(m.b);
  if (!a || !b) return 0;
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function memberStrain(m, nodes) {
  const len = memberLength(m, nodes);
  if (m.rest <= 0) return 0;
  return (len - m.rest) / m.rest;
}

// Solve one distance constraint. Returns the applied strain magnitude.
export function solveMember(m, nodes, dt) {
  const a = nodes.get(m.a), b = nodes.get(m.b);
  if (!a || !b || m.broken) return 0;
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 0.0001;
  const diff = len - m.rest;
  // Cables only resist tension (stretch), never compression.
  if (m.kind === 'cable' && diff < 0) { m.slack = true; return 0; }
  m.slack = false;
  const strain = diff / m.rest;
  const k = m.stiffness * 0.9;
  const off = (diff / len) * k;
  const ox = dx * off, oy = dy * off;
  const wa = a.pinned ? 0 : 1 / a.mass;
  const wb = b.pinned ? 0 : 1 / b.mass;
  const sum = wa + wb;
  if (sum === 0) return Math.abs(strain);
  if (!a.pinned) { a.x += ox * (wa / sum); a.y += oy * (wa / sum); }
  if (!b.pinned) { b.x -= ox * (wb / sum); b.y -= oy * (wb / sum); }
  return Math.abs(strain);
}

export function applyStress(m, strain, dt) {
  // Stress is |strain| scaled to breakForce; >1 means the member should snap.
  const target = Math.min(2, Math.abs(strain) * 8);
  m.stress = m.stress * 0.85 + target * 0.15;
  m.heat = Math.max(m.heat * 0.92, Math.min(1, m.stress));
  return m.stress;
}
