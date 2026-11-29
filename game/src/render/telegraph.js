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
  ctx.font = 'bold 12px "Consolas", monospace';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const readout = aimReadout(world, { x: aim.x0, y: aim.y0 }, { x: aim.x1, y: aim.y1 });
  const rx = (a.x + b.x) / 2 + 8, ry = (a.y + b.y) / 2;
  const rw = ctx.measureText(readout).width + 12;
  ctx.fillStyle = 'rgba(12, 16, 26, 0.88)';
  ctx.fillRect(rx - 6, ry - 9, rw, 18);
  ctx.fillStyle = '#e8e2d4';
  ctx.fillText(readout, rx, ry);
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
  // Ground-impact time: solve y(t) = groundY so the arc ends on the ground,
  // not 1.2 s underground (the marker + forecast must stay on-screen).
  const groundY = (world.biome && world.biome.hopper) ? world.biome.hopper.y : 580;
  let tHit = 1.2;
  const a2 = 0.5 * g, b2 = vy, c2 = y - groundY;
  const disc = b2 * b2 - 4 * a2 * c2;
  if (disc >= 0) {
    const t1 = (-b2 + Math.sqrt(disc)) / (2 * a2);
    if (t1 > 0 && t1 < tHit) tHit = t1;
  }
  ctx.save();
  ctx.strokeStyle = 'rgba(126, 200, 80, 0.95)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  const s0 = toS(x, y);
  ctx.moveTo(s0.x, s0.y);
  for (let t = 0.05; t <= tHit; t += 0.05) {
    const px = x + vx * t;
    const py = y + vy * t + 0.5 * g * t * t;
    const s = toS(px, py);
    ctx.lineTo(s.x, s.y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  // Landing marker: small ring where the arc ends (on the ground).
  const ex = x + vx * tHit, ey = y + vy * tHit + 0.5 * g * tHit * tHit;
  const se = toS(ex, ey);
  ctx.strokeStyle = 'rgba(126, 200, 80, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(se.x, se.y, 7, 0, Math.PI * 2); ctx.stroke();
  // Forecast: does the predicted landing reach the hopper / target?
  const hopper = world.biome && world.biome.hopper;
  if (hopper) {
    const makes = ex >= hopper.x - hopper.w / 2 && ex <= hopper.x + hopper.w / 2;
    const text = makes ? 'PREDICTED: MAKES IT' : 'PREDICTED: SHORT';
    ctx.font = 'bold 12px "Consolas", monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    const w = ctx.measureText(text).width + 12;
    ctx.fillStyle = 'rgba(12, 16, 26, 0.9)';
    ctx.fillRect(se.x - w / 2, se.y - 46, w, 18);
    ctx.strokeStyle = makes ? '#7ec850' : '#f0a830';
    ctx.lineWidth = 1;
    ctx.strokeRect(se.x - w / 2, se.y - 46, w, 18);
    ctx.fillStyle = makes ? '#bfe8a8' : '#ffd166';
    ctx.fillText(text, se.x, se.y - 37);
  }
  ctx.restore();
}
