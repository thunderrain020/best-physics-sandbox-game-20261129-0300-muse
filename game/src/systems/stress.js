// Stress model: per-member stress 0..2, heat color, break threshold, peak tracking.
// Named-member diagnostics: every member has a readable label (TIMBER #4) and
// a realistic kN load vs. capacity, so a snap can say exactly what broke.

// Per-part ordinal: the nth member of that part in build order.
export function memberLabel(m, world) {
  const def = (m.part || 'timber').toUpperCase().replace(/[^A-Z]/g, '');
  let n = 0;
  for (const x of world.members || []) {
    if (x.part === m.part) { n++; if (x === m || x.id === m.id) break; }
  }
  if (n === 0) n = 1;
  return `${def} #${n}`;
}

// Capacity in kN: realistic engineering scale (24-534 kN), never tiny decimals.
export function memberCapacityKn(m) {
  return Math.round(((m.breakForce || 900) / 10));
}

// Current load in kN from live stress (stress 1.0 ~= capacity).
export function memberLoadKn(m) {
  return Math.max(0, Math.round((m.stress || 0) * memberCapacityKn(m) * 1.05));
}

export function fixSuggestion(m, world) {
  const label = memberLabel(m, world);
  if (m.part === 'timber') return `Swap ${label} for Steel or add a diagonal Truss brace`;
  if (m.part === 'steel') return `Add a diagonal Truss brace under ${label}`;
  if (m.part === 'cable') return `Add a second Cable beside ${label} or swap it for Steel`;
  return `Add a diagonal Truss brace beside ${label}`;
}

// Record the FIRST snap of a run (the one the post-run card names).
export function recordFirstSnap(world, m, loadKn) {
  if (world.firstSnap) return world.firstSnap;
  const capKn = memberCapacityKn(m);
  const load = typeof loadKn === 'number' ? loadKn : memberLoadKn(m);
  world.firstSnap = {
    label: memberLabel(m, world), loadKn: load, capKn,
    fix: fixSuggestion(m, world),
  };
  return world.firstSnap;
}

export function stressColor(stress) {
  // 0 = normal material, 0.65 = amber glow, 0.95+ = pulsing crimson.
  if (stress < 0.45) return null;
  if (stress < 0.75) {
    const t = (stress - 0.45) / 0.3;
    return { color: '#f0a830', alpha: 0.25 + t * 0.45 };
  }
  const t = Math.min(1, (stress - 0.75) / 0.25);
  return { color: '#e63946', alpha: 0.45 + t * 0.5, pulse: true };
}

export function maxStress(members, pistons) {
  let m = 0;
  for (const x of members) m = Math.max(m, x.stress || 0);
  for (const x of pistons || []) m = Math.max(m, x.stress || 0);
  return m;
}

export function stressedMembers(members, threshold) {
  return members.filter((m) => !m.broken && (m.stress || 0) >= (threshold || 0.65));
}

export function breakOverstressed(world) {
  let broke = 0;
  for (const m of world.members) {
    if (!m.broken && m.stress > 1.0) { m.broken = true; broke++; }
  }
  for (const p of world.pistons) {
    if (!p.broken && p.stress > 1.0) { p.broken = true; broke++; }
  }
  world.brokenCount += broke;
  return broke;
}

export function peakStress(world) {
  return maxStress(world.members, world.pistons);
}

export function stressGrade(stress) {
  if (stress < 0.4) return 'S';
  if (stress < 0.6) return 'A';
  if (stress < 0.8) return 'B';
  return 'C';
}
