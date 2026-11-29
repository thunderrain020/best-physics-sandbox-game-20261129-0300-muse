// Radial blast: shatters nearby beams, hurls debris with shockwave rings.
export function applyBlast(world, cx, cy, radius, power) {
  let shattered = 0;
  let hurled = 0;
  for (const m of world.members) {
    const a = world.nodes.get(m.a), b = world.nodes.get(m.b);
    if (!a || !b || m.broken) continue;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const d = Math.hypot(mx - cx, my - cy);
    if (d < radius) {
      m.broken = true;
      shattered++;
      const ang = Math.atan2(my - cy, mx - cx);
      const f = (1 - d / radius) * power;
      if (!a.pinned) { a.x += Math.cos(ang) * f * 0.02; a.y += Math.sin(ang) * f * 0.02 - f * 0.01; }
      if (!b.pinned) { b.x += Math.cos(ang) * f * 0.02; b.y += Math.sin(ang) * f * 0.02 - f * 0.01; }
    }
  }
  for (const p of world.pistons) {
    const a = world.nodes.get(p.a), b = world.nodes.get(p.b);
    if (!a || !b || p.broken) continue;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    if (Math.hypot(mx - cx, my - cy) < radius * 0.7) { p.broken = true; shattered++; }
  }
  for (const pl of world.payloads) {
    const d = Math.hypot(pl.x - cx, pl.y - cy);
    if (d < radius * 1.4) {
      const ang = Math.atan2(pl.y - cy, pl.x - cx);
      const f = (1 - d / (radius * 1.4)) * power;
      pl.px = pl.x - Math.cos(ang) * f * 0.012;
      pl.py = pl.y - Math.sin(ang) * f * 0.012 - f * 0.006;
      hurled++;
    }
  }
  world.brokenCount += shattered;
  return { shattered, hurled };
}

export function detonateAllCharges(world, effectScale) {
  let count = 0;
  const blasts = [];
  for (const c of world.charges) {
    if (c.armed && !c.detonated) {
      c.detonated = true;
      c.armed = false;
      const r = applyBlast(world, c.x, c.y, c.radius * (effectScale || 1), c.power);
      blasts.push({ x: c.x, y: c.y, radius: c.radius * (effectScale || 1), ...r });
      count++;
    }
  }
  return { count, blasts };
}
