// Telegraphs: dashed load-path / trajectory route line, numbered stops, aim guide.
export function drawRoute(ctx, world, view) {
  const route = world.route;
  if (!route || route.length < 2) return;
  const { cam, cw, ch } = view;
  const toS = (x, y) => ({ x: (x - cam.x) * cam.zoom + cw / 2, y: (y - cam.y) * cam.zoom + ch / 2 });
  ctx.save();
  ctx.strokeStyle = '#f0a830';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  route.forEach((pt, i) => {
    const s = toS(pt.x, pt.y);
    if (i === 0) ctx.moveTo(s.x, s.y); else ctx.lineTo(s.x, s.y);
  });
  ctx.stroke();
  ctx.setLineDash([]);
  // Numbered stops.
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  route.forEach((pt, i) => {
    const s = toS(pt.x, pt.y);
    ctx.fillStyle = '#f0a830';
    ctx.beginPath(); ctx.arc(s.x, s.y - 14, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a1408';
    ctx.fillText(String(i + 1), s.x, s.y - 13);
  });
  ctx.restore();
}

export function drawAimGuide(ctx, world, view) {
  const aim = world.aim;
  if (!aim || !aim.active) return;
  const { cam, cw, ch } = view;
  const toS = (x, y) => ({ x: (x - cam.x) * cam.zoom + cw / 2, y: (y - cam.y) * cam.zoom + ch / 2 });
  const a = toS(aim.x0, aim.y0), b = toS(aim.x1, aim.y1);
  ctx.save();
  ctx.strokeStyle = 'rgba(232, 226, 212, 0.7)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 5]);
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#e8e2d4';
  ctx.font = '12px "Consolas", monospace';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const len = Math.hypot(aim.x1 - aim.x0, aim.y1 - aim.y0).toFixed(0);
  ctx.fillText(`${len} px`, (a.x + b.x) / 2 + 8, (a.y + b.y) / 2);
  ctx.restore();
}
