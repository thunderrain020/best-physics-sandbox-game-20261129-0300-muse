// Pure flight telemetry for the active payload (no side effects).
// Range/apex/speed/impact in metres (24 px = 1 m), driven by the payload's
// launch origin and lowest point, recorded by payload.js.
const PX_PER_M = 24;

export function flightTelemetry(world) {
  const list = world.payloads || [];
  // Only a payload that is actually airborne and moving counts as a flight;
  // grounded props and static spawns must not produce a metrics pill.
  let best = null, bestSpeed = 0;
  for (const p of list) {
    if (p.x0 === undefined || p.grounded) continue;
    const speed = Math.hypot(p.vx || 0, p.vy || 0) / PX_PER_M;
    if (speed > 2 && speed > bestSpeed) { bestSpeed = speed; best = p; }
  }
  if (!best) return null;
  const p = best;
  const dx = (p.x - p.x0) / PX_PER_M;
  const apex = Math.max(0, (p.y0 - p.minY) / PX_PER_M);
  const speed = Math.hypot(p.vx || 0, p.vy || 0) / PX_PER_M;
  return {
    range: dx,
    apex,
    speed,
    impact: p.impact || 0,
    flying: !p.grounded,
    landed: !!p.grounded,
  };
}

// Metric length + angle label for the aim guide (px -> m, 24 px = 1 m).
export function aimReadout(world, from, to) {
  const dx = (to.x - from.x) / PX_PER_M;
  const dy = (from.y - to.y) / PX_PER_M;
  const len = Math.hypot(dx, dy).toFixed(1);
  const ang = Math.round(Math.atan2(dy, dx) * 180 / Math.PI);
  return `${len}m ∠${ang}°`;
}
