// Ghost fix badge (V7 Detail #4): after a failure, the build screen marks
// the member nearest the recorded break with a dashed magenta outline and
// a FIX HERE tag, so the player sees exactly what to improve.
export function drawGhostBadge(ctx, world, view) {
  const g = world.ghostBreak;
  if (!g || g.x === undefined) return;
  const { cam, cw, ch } = view;
  let best = null, bd = 1e9;
  for (const m of world.members) {
    if (m.broken) continue;
    const a = world.nodes.get(m.a), b = world.nodes.get(m.b);
    if (!a || !b) continue;
    const d = Math.hypot((a.x + b.x) / 2 - g.x, (a.y + b.y) / 2 - g.y);
    if (d < bd) { bd = d; best = [a, b]; }
  }
  if (!best) return;
  const s0 = { x: (best[0].x - cam.x) * cam.zoom + cw / 2, y: (best[0].y - cam.y) * cam.zoom + ch / 2 };
  const s1 = { x: (best[1].x - cam.x) * cam.zoom + cw / 2, y: (best[1].y - cam.y) * cam.zoom + ch / 2 };
  ctx.save();
  ctx.strokeStyle = '#e879f9';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath(); ctx.moveTo(s0.x, s0.y); ctx.lineTo(s1.x, s1.y); ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = 'bold 13px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e879f9';
  ctx.fillText('FIX HERE', (s0.x + s1.x) / 2, (s0.y + s1.y) / 2 - 12);
  ctx.restore();
}
