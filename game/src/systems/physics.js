// Deterministic 60 Hz sub-stepped solver. Fixed-timestep accumulator + seeded PRNG.
// 8 sub-steps per frame, dt = 1/480 per sub-step. Verlet integration.
import { integrateNode, clampNodeSpeed } from '../entities/node.js';
import { integratePayload } from '../entities/payload.js';
import { solveMember, applyStress } from '../entities/member.js';
import { solvePiston } from '../entities/piston.js';
import { stepWheel } from '../entities/wheel.js';
import { collideWorld } from './collision.js';
import { spawnCallout } from '../render/fx.js';
import { memberLabel } from '../render/stress-labels.js';
import { partDef } from '../data/parts.js';

// Readable break feedback: CRACK! / SNAP! + the load in kN at the break point.
function breakCallout(world, m, part) {
  const a = world.nodes.get(m.a), b = world.nodes.get(m.b);
  if (!a || !b || !world.fx) return;
  const bf = part === 'piston' ? 3200 : partDef(part).breakForce;
  const kn = (m.stress * bf / 1000).toFixed(1);
  const word = m.stress > 1.4 ? 'SNAP!' : 'CRACK!';
  spawnCallout(world.fx, (a.x + b.x) / 2, (a.y + b.y) / 2 - 10, `${word} ${kn} kN`, '#e63946');
}

export const GRAVITY = 420;
export const DAMPING = 0.9992;
export const SUBSTEPS = 8;
export const MAX_SPEED = 1400;

export function stepWorld(world, dt, input, effects) {
  const sub = dt / SUBSTEPS;
  const tremor = world.tremor || { active: false, amp: 0, phase: 0 };
  for (let s = 0; s < SUBSTEPS; s++) {
    const t = world.time + s * sub;
    let ax = 0, ay = 0;
    if (tremor.active) {
      const w = Math.sin(t * 9 + tremor.phase) * tremor.amp;
      ax = w * 60;
      ay = Math.abs(Math.sin(t * 7)) * tremor.amp * 20;
    }
    for (const n of world.nodes.values()) {
      integrateNode(n, sub, GRAVITY, DAMPING, ax, ay);
      clampNodeSpeed(n, sub, MAX_SPEED);
    }
    for (const p of world.payloads) {
      integratePayload(p, sub, GRAVITY, DAMPING);
    }
    // Constraint iterations: 4 passes for a stiff, stable truss.
    for (let it = 0; it < 4; it++) {
      for (const m of world.members) {
        if (m.broken) continue;
        const strain = solveMember(m, world.nodes, sub);
        if (it === 0) applyStress(m, strain, sub);
      }
      for (const p of world.pistons) {
        if (p.broken) continue;
        const strain = solvePiston(p, world.nodes);
        if (it === 0) applyStress(p, strain, sub);
      }
    }
    for (const w of world.wheels) {
      stepWheel(w, world.nodes, sub, world.effects.wheelTorque || 900);
    }
    collideWorld(world, sub, effects);
  }
  world.time += dt;
  // Break check after the full step (max 2 callouts per step so a collapse
  // does not flood the screen with overlapping labels).
  let broke = 0, called = 0;
  for (const m of world.members) {
    if (!m.broken && m.stress > 1.0) {
      m.broken = true; broke++;
      // Most recent snap, for the WHAT BROKE report: exact member, actual
      // vs capacity kN, sim time, and break point (Crash Cam target).
      const bf = partDef(m.part).breakForce;
      const a = world.nodes.get(m.a), b = world.nodes.get(m.b);
      world.lastBreak = { part: m.part, kn: m.stress * bf / 1000, limit: bf / 1000,
        label: memberLabel(world, m), at: world.time,
        x: a && b ? (a.x + b.x) / 2 : 0, y: a && b ? (a.y + b.y) / 2 : 0 };
      if (called < 2) { breakCallout(world, m, m.part); called++; }
    }
  }
  for (const p of world.pistons) {
    if (!p.broken && p.stress > 1.0) {
      p.broken = true; broke++;
      const a = world.nodes.get(p.a), b = world.nodes.get(p.b);
      world.lastBreak = { part: 'piston', kn: p.stress * 3200 / 1000, limit: 3.2,
        label: memberLabel(world, p), at: world.time,
        x: a && b ? (a.x + b.x) / 2 : 0, y: a && b ? (a.y + b.y) / 2 : 0 };
      if (called < 2) { breakCallout(world, p, 'piston'); called++; }
    }
  }
  if (broke > 0) {
    world.brokenCount += broke;
    if (world.lastBreak) world.lastBreak.count = world.brokenCount;
  }
  return broke;
}

export function resetWorldTime(world) {
  world.time = 0;
  world.brokenCount = 0;
}
