// Telegraphs: dashed load-path / trajectory route line, numbered stops, aim guide.
import { aimReadout } from '../systems/flight.js';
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
  const readout = aimReadout(world, { x: aim.x0, y: aim.y0 }, { x: aim.x1, y: aim.y1 });
  ctx.fillText(readout, (a.x + b.x) / 2 + 8, (a.y + b.y) / 2);
  ctx.restore();
}

// Dashed predicted flight arc for the active payload, from its launch
// velocity (Verlet: velocity = (pos - prev) * 480 px/s), 1.2 s ahead.
export function drawFlightTrail(ctx, world, view) {
  const list = world.payloads || [];
  if (!list.length) return;
  const p = list[list.length - 1];
  if (p.grounded || (!p.flying && (p.vx === 0 && p.vy === 0))) return;
  const { cam, cw, ch } = view;
  const toS = (x, y) => ({ x: (x - cam.x) * cam.zoom + cw / 2, y: (y - cam.y) * cam.zoom + ch / 2 });
  const g = 980;
  let x = p.x, y = p.y;
  const vx = p.vx || (p.x - p.px) * 480;
  const vy = p.vy || (p.y - p.py) * 480;
  ctx.save();
  ctx.strokeStyle = 'rgba(126, 200, 80, 0.95)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  const s0 = toS(x, y);
  ctx.moveTo(s0.x, s0.y);
  for (let t = 0.05; t <= 1.2; t += 0.05) {
    const px = x + vx * t;
    const py = y + vy * t + 0.5 * g * t * t;
    const s = toS(px, py);
    ctx.lineTo(s.x, s.y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  // Landing marker: small ring where the arc ends.
  const ex = x + vx * 1.2, ey = y + vy * 1.2 + 0.5 * g * 1.44;
  const se = toS(ex, ey);
  ctx.strokeStyle = 'rgba(126, 200, 80, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(se.x, se.y, 7, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
