// Deterministic 60 Hz sub-stepped solver. Fixed-timestep accumulator + seeded PRNG.
// 8 sub-steps per frame, dt = 1/480 per sub-step. Verlet integration.
import { integrateNode, clampNodeSpeed } from '../entities/node.js';
import { integratePayload } from '../entities/payload.js';
import { solveMember, applyStress } from '../entities/member.js';
import { solvePiston } from '../entities/piston.js';
import { stepWheel } from '../entities/wheel.js';
import { collideWorld } from './collision.js';
import { recordFirstSnap } from './stress.js';
import { spawnCallout } from '../render/fx.js';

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
  // Break check after the full step. The first snap gets a named local
  // callout (TIMBER #4 SNAP! 142 kN) so the player sees exactly what broke.
  let broke = 0;
  for (const m of world.members) {
    if (!m.broken && m.stress > 1.0) {
      m.broken = true; broke++;
      if (!world.firstSnap) {
        const snap = recordFirstSnap(world, m);
        const a = world.nodes.get(m.a), b = world.nodes.get(m.b);
        if (a && b) spawnCallout(world.fx, (a.x + b.x) / 2, (a.y + b.y) / 2 - 24, `${snap.label} SNAP! ${snap.loadKn} kN`, '#e63946');
      }
    }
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
