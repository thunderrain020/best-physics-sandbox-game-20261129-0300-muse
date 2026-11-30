// Deterministic 60 Hz sub-stepped solver. Fixed-timestep accumulator + seeded PRNG.
// 8 sub-steps per frame, dt = 1/480 per sub-step. Verlet integration.
import { integrateNode, clampNodeSpeed } from '../entities/node.js';
import { integratePayload } from '../entities/payload.js';
import { partDef } from '../data/parts.js';

// kN scale: capacity kN = breakForce / 9.5 (Timber 900 -> 95 kN); the load
// at the snap is the member's stress ratio times its capacity.
export function capacityKn(partId) {
  return Math.max(1, Math.round(partDef(partId).breakForce / 9.5));
}

function recordFirstSnap(world, m) {
  if (world.firstSnap) return;
  const cap = capacityKn(m.part);
  world.firstSnap = {
    part: m.part,
    name: partDef(m.part).name.toUpperCase(),
    id: m.id,
    loadKn: Math.round((m.stress || 1) * cap),
    capKn: cap,
  };
}
import { solveMember, applyStress } from '../entities/member.js';
import { solvePiston } from '../entities/piston.js';
import { stepWheel } from '../entities/wheel.js';
import { collideWorld } from './collision.js';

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
  // Break check after the full step.
  let broke = 0;
  for (const m of world.members) {
    if (!m.broken && m.stress > 1.0) { recordFirstSnap(world, m); m.broken = true; broke++; }
  }
  for (const p of world.pistons) {
    if (!p.broken && p.stress > 1.0) { p.broken = true; broke++; }
  }
  if (broke > 0) world.brokenCount += broke;
  return broke;
}

export function resetWorldTime(world) {
  world.time = 0;
  world.brokenCount = 0;
}
