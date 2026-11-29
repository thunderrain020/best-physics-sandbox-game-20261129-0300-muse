// Collisions: circle-vs-terrain, node-vs-terrain, circle-vs-beam-segment.
import { groundHeight } from '../data/biomes.js';

function collideCircleTerrain(p, biome) {
  const gy = groundHeight(biome, p.x);
  if (gy > 1500) return false;
  const bottom = p.y + p.radius;
  if (bottom > gy) {
    p.y = gy - p.radius;
    const vy = (p.y - p.py);
    p.py = p.y + vy * -p.restitution;
    p.px = p.x + (p.x - p.px) * 0.82;
    p.grounded = true;
    if (Math.abs(vy) > 6) p.impact = Math.abs(vy);
    return true;
  }
  p.grounded = false;
  return false;
}

function collideNodeTerrain(n, biome) {
  const gy = groundHeight(biome, n.x);
  if (gy > 1500) return false;
  if (n.y + n.radius > gy) {
    n.y = gy - n.radius;
    const vy = n.y - n.py;
    n.py = n.y + vy * -0.2;
    n.px = n.x + (n.x - n.px) * 0.85;
    return true;
  }
  return false;
}

function collideCircleMember(p, m, nodes) {
  const a = nodes.get(m.a), b = nodes.get(m.b);
  if (!a || !b || m.broken) return false;
  const dx = b.x - a.x, dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  if (len2 < 0.0001) return false;
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = a.x + dx * t, cy = a.y + dy * t;
  const ddx = p.x - cx, ddy = p.y - cy;
  const d = Math.hypot(ddx, ddy);
  const minD = p.radius + 3;
  if (d < minD && d > 0.0001) {
    const push = (minD - d) / d;
    p.x += ddx * push * 0.7;
    p.y += ddy * push * 0.7;
    const imp = Math.hypot(p.vx, p.vy);
    if (imp > 240) {
      m.stress = Math.min(2, m.stress + imp / 1400);
    }
    return true;
  }
  return false;
}

export function collideWorld(world, dt, effects) {
  const biome = world.biome;
  for (const n of world.nodes.values()) {
    if (!n.pinned) collideNodeTerrain(n, biome);
  }
  for (const p of world.payloads) {
    const hit = collideCircleTerrain(p, biome);
    if (hit && p.impact > 9 && effects) effects.onImpact(p, p.impact);
    for (const m of world.members) {
      collideCircleMember(p, m, world.nodes);
    }
  }
  for (const w of world.wheels) {
    const n = world.nodes.get(w.nodeId);
    if (!n) continue;
    const gy = groundHeight(biome, n.x);
    if (gy < 1500 && n.y + w.radius > gy - 4) w.grounded = true;
    else w.grounded = false;
  }
}
