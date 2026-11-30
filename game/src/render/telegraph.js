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
  // FIX #1: numbered stop badges removed — the dashed load-path line reads
  // on its own; no text sits over the structure. Plain dots mark the stops.
  route.forEach((pt) => {
    const s = toS(pt.x, pt.y);
    ctx.fillStyle = '#f0a830';
    ctx.beginPath(); ctx.arc(s.x, s.y, 3.5, 0, Math.PI * 2); ctx.fill();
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
  // FIX #1: aim length readout removed — the dashed guide line alone aims;
  // no text panel over the live action.
  ctx.restore();
}
