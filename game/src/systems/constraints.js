// Constraint assembly: build members between nodes, validate length/cost, snap to grid.
import { createMember } from '../entities/member.js';
import { createPiston } from '../entities/piston.js';
import { partDef } from '../data/parts.js';

export function snapToGrid(x, y, grid) {
  if (!grid) return { x, y };
  return { x: Math.round(x / grid) * grid, y: Math.round(y / grid) * grid };
}

export function findNodeNear(nodes, x, y, radius) {
  let best = null, bestD = radius;
  for (const n of nodes.values()) {
    if (n.broken) continue;
    const d = Math.hypot(n.x - x, n.y - y);
    if (d < bestD) { bestD = d; best = n; }
  }
  return best;
}

export function canPlaceMember(partId, a, b) {
  const def = partDef(partId);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  if (def.kind === 'beam' || def.kind === 'cable' || def.kind === 'spring') {
    if (len < def.minLen || len > def.maxLen) return { ok: false, reason: 'length' };
  }
  if (a.id === b.id) return { ok: false, reason: 'same-node' };
  return { ok: true, len };
}

export function addMember(world, partId, a, b) {
  const check = canPlaceMember(partId, a, b);
  if (!check.ok) return null;
  const len = check.len;
  if (partId === 'piston') {
    const p = createPiston(a.id, b.id, len);
    world.pistons.push(p);
    return p;
  }
  const m = createMember(a.id, b.id, partId, len);
  world.members.push(m);
  return m;
}

export function removeMember(world, m) {
  const i = world.members.indexOf(m);
  if (i >= 0) world.members.splice(i, 1);
  const j = world.pistons.indexOf(m);
  if (j >= 0) world.pistons.splice(j, 1);
}

export function memberCost(partId) {
  return partDef(partId).cost;
}
