// Stress model: per-member stress 0..2, heat color, break threshold, peak tracking.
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
