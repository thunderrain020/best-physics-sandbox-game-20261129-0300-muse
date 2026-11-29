// Shared staging helpers for the deterministic screenshot modes.
import { spawnCallout, spawnDust, spawnSparks, spawnSplinters, spawnRing, spawnFire, spawnSmokeTrail, spawnDebris } from '../render/fx.js';
import { partDef } from '../data/parts.js';
import { memberLabel } from '../render/stress-labels.js';

// Deterministic joint-load history for the diagnostic sparkline: a smooth
// ramp from the staged warm-up to the recorded peak stress (the staged run
// only steps a few frames, too few for a real 24-point history).
export function seedLoadHistory(world) {
  const peak = world.peakStress || 0.9;
  const hist = [];
  for (let i = 0; i < 24; i++) {
    const t = i / 23;
    const ramp = peak * (0.25 + 0.75 * t * t);
    const spike = i === 21 ? peak * 0.12 : 0;
    hist.push(Math.min(1.4, ramp + spike));
  }
  world.loadHistory = hist;
}

// Break the whole centre panel (all members whose midpoint is near the
// impact point), sag the deck into the gap, and heat-stress the
// neighbours so the collapse reads at a glance. Returns the snap point.
export function stageCollapse(world, x, y) {
  let px = x, py = y;
  let best = null, bestD = 1e9;
  for (const m of world.members) {
    if (m.broken) continue;
    const a = world.nodes.get(m.a), b = world.nodes.get(m.b);
    if (!a || !b) continue;
    const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
    const d = Math.hypot(cx - x, cy - y);
    if (d < bestD) { bestD = d; best = m; }
  }
  if (best) {
    const a = world.nodes.get(best.a), b = world.nodes.get(best.b);
    px = (a.x + b.x) / 2; py = (a.y + b.y) / 2;
  }
  for (const m of world.members) {
    if (m.broken) continue;
    const a = world.nodes.get(m.a), b = world.nodes.get(m.b);
    if (!a || !b) continue;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    if (Math.hypot(mx - px, my - py) < 45) {
      m.broken = true;
      world.brokenCount += 1;
      // Record the first snapped member for the WHAT BROKE report: exact
      // member label, actual load vs its break capacity (1.15x = clearly
      // over the limit), sim time, and break point (Crash Cam target).
      if (!world.lastBreak) {
        const bf = partDef(m.part).breakForce;
        world.lastBreak = { part: m.part, kn: Math.max(m.stress || 0, 1.15) * bf / 1000 * 60, limit: bf / 1000 * 60,
          label: memberLabel(world, m), at: world.time, x: mx, y: my };
      }
    }
  }
  for (const n of world.nodes.values()) {
    if (n.pinned || n.broken) continue;
    const d = Math.hypot(n.x - px, n.y - py);
    if (d < 90) {
      const sag = 30 * (1 - d / 90);
      n.y += sag; n.py += sag;
    }
  }
  for (const m of world.members) {
    if (m.broken) continue;
    const a = world.nodes.get(m.a), b = world.nodes.get(m.b);
    if (!a || !b) continue;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    if (Math.hypot(mx - px, my - py) < 150) m.stress = Math.max(m.stress || 0, 0.88);
  }
  if (world.lastBreak) world.lastBreak.count = world.brokenCount;
  return { x: px, y: py };
}

// The most-stressed surviving member/piston + its load in kN.
export function peakKn(world) {
  let best = null, bestS = 0;
  for (const m of world.members) {
    if (!m.broken && (m.stress || 0) > bestS) { bestS = m.stress; best = { part: m.part, stress: m.stress }; }
  }
  for (const p of world.pistons || []) {
    if (!p.broken && (p.stress || 0) > bestS) { bestS = p.stress; best = { part: 'piston', stress: p.stress }; }
  }
  if (!best) return null;
  const bf = best.part === 'piston' ? 3200 : partDef(best.part).breakForce;
  return { stress: bestS, kn: bestS * bf / 1000 * 60, part: best.part };
}

// One CRACK! / FRACTURE! / SNAP! callout at the break point, labelled with
// the load in realistic kN. A single callout, offset right so it never
// overlaps the beacon / big label.
export function breakCallouts(world, x, y) {
  const pk = peakKn(world);
  const kn = pk ? pk.kn.toFixed(1) : '1.9';
  const word = pk && pk.stress > 1.4 ? 'SNAP!' : pk && pk.stress > 0.9 ? 'FRACTURE!' : 'CRACK!';
  spawnCallout(world.fx, x + 140, y - 70, `${word} ${kn} kN`, '#e879f9');
}

export function stageFx(world, x, y) {
  spawnDust(world.fx, x, y, 40);
  spawnSplinters(world.fx, x, y, 22);
  spawnFire(world.fx, x, y, 12);
  spawnSparks(world.fx, x, y, 24, '#ffd23e');
  spawnSparks(world.fx, x, y, 10, '#e63946');
  spawnSmokeTrail(world.fx, x, y, 14);
  spawnDebris(world.fx, x, y, 12);
  spawnRing(world.fx, x, y, '#e63946');
}
