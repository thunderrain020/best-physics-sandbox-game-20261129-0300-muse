// Sky, stepped quarry benches, floodlights, dust motes. Per-zone
// atmosphere (slate-teal dusk / cool dusk / alpine day / foundry night).
import { zonePalette } from '../data/palette.js';

export function drawBackdrop(ctx, world, view) {
  const { cw, ch } = view;
  const zone = zonePalette(world.biome.zone || 0);
  if (view.state && view.state.blueprint) {
    ctx.fillStyle = '#0a2a4a';
    ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = 'rgba(180, 220, 255, 0.10)'; ctx.lineWidth = 1;
    for (let x = 0; x <= cw; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ch); ctx.stroke(); }
    for (let y = 0; y <= ch; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(180, 220, 255, 0.22)';
    for (let x = 0; x <= cw; x += 200) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ch); ctx.stroke(); }
    for (let y = 0; y <= ch; y += 200) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke(); }
    return;
  }
  const g = ctx.createLinearGradient(0, 0, 0, ch);
  g.addColorStop(0, zone.sky[0]);
  g.addColorStop(0.7, zone.sky[1]);
  g.addColorStop(1, zone.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, cw, ch);

  // Sun disc or stars.
  if (zone.skyKind === 'day' || zone.skyKind === 'golden') {
    const sx = zone.skyKind === 'day' ? cw - 220 : cw - 180;
    const sy = zone.skyKind === 'day' ? 80 : 110;
    const sg = ctx.createRadialGradient(sx, sy, 4, sx, sy, 90);
    sg.addColorStop(0, 'rgba(255, 246, 210, 0.95)');
    sg.addColorStop(0.25, 'rgba(255, 220, 140, 0.55)');
    sg.addColorStop(1, 'rgba(255, 220, 140, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(sx - 90, sy - 90, 180, 180);
    ctx.fillStyle = '#fff6d2';
    ctx.beginPath(); ctx.arc(sx, sy, 26, 0, Math.PI * 2); ctx.fill();
  }
  if (zone.skyKind === 'night' || zone.skyKind === 'dusk') {
    ctx.fillStyle = 'rgba(232, 236, 255, 0.8)';
    for (let i = 0; i < 40; i++) {
      const x = (i * 173 + 41) % cw, y = (i * 97 + 13) % (ch * 0.4);
      ctx.beginPath(); ctx.arc(x, y, i % 5 === 0 ? 1.8 : 1, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Two stepped-bench layers: far pale + near dark quarry benches.
  drawBenches(ctx, world, view, ch * 0.62, 0.42, 'rgba(96, 108, 120, 0.30)', 0.6);
  drawBenches(ctx, world, view, ch * 0.72, 0.62, 'rgba(76, 88, 102, 0.55)', 1);
  const hg = ctx.createLinearGradient(0, ch * 0.55, 0, ch * 0.75);
  hg.addColorStop(0, 'rgba(240, 168, 48, 0)');
  hg.addColorStop(0.5, 'rgba(240, 168, 48, 0.14)');
  hg.addColorStop(1, 'rgba(240, 168, 48, 0)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, ch * 0.55, cw, ch * 0.2);

  // Flooded pit at the slate-quarry floor.
  if ((world.biome.zone || 0) === 0) {
    const wy = ch * 0.86;
    const wg = ctx.createLinearGradient(0, wy, 0, ch);
    wg.addColorStop(0, 'rgba(58, 106, 120, 0.75)');
    wg.addColorStop(1, 'rgba(20, 44, 56, 0.9)');
    ctx.fillStyle = wg;
    ctx.fillRect(0, wy, cw, ch - wy);
    ctx.strokeStyle = 'rgba(110, 200, 232, 0.35)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      const y = wy + 8 + i * 9, x0 = ((i * 211 + 60) % cw);
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + 90 + (i % 3) * 40, y); ctx.stroke();
    }
  }

  const rg = ctx.createRadialGradient(cw - 180, 90, 10, cw - 180, 90, 260);
  rg.addColorStop(0, zone.glow || 'rgba(255, 214, 120, 0.42)');
  rg.addColorStop(1, 'rgba(240, 168, 48, 0)');
  ctx.fillStyle = rg;
  ctx.fillRect(cw - 440, 0, 440, 340);

  ctx.save();
  ctx.fillStyle = 'rgba(232, 226, 212, 0.16)';
  const t = view.time || 0;
  for (let i = 0; i < 26; i++) {
    const x = ((i * 197 + t * 12) % (cw + 40)) - 20, y = ((i * 131 + t * 5) % (ch * 0.8)) + 30;
    ctx.beginPath(); ctx.arc(x, y, 1.4 + (i % 3) * 0.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Stepped quarry benches with strata, rim light, gantry cranes.
function drawBenches(ctx, world, view, baseY, alpha, color, scale) {
  const { cw } = view;
  const off = (world.cam.x * 0.2 * scale) % 480;
  ctx.save();
  for (let i = -1; i < 5; i++) {
    const x = i * 480 - off;
    const h = (120 + ((i * 53) % 70)) * scale;
    const base = baseY;
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.lineTo(x, base - h * 0.5); ctx.lineTo(x + 90, base - h * 0.5);
    ctx.lineTo(x + 90, base - h * 0.78); ctx.lineTo(x + 210, base - h * 0.78);
    ctx.lineTo(x + 210, base - h * 1.05); ctx.lineTo(x + 330, base - h * 1.05);
    ctx.lineTo(x + 330, base - h * 0.6); ctx.lineTo(x + 420, base - h * 0.6);
    ctx.lineTo(x + 420, base);
    ctx.closePath();
    ctx.fill();
    // Outline the stepped silhouette.
    ctx.strokeStyle = 'rgba(232, 226, 212, 0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Strata lines across the bench faces.
    ctx.globalAlpha = alpha * 0.6;
    ctx.strokeStyle = 'rgba(232, 226, 212, 0.18)';
    ctx.lineWidth = 1.5;
    for (let s = 1; s <= 3; s++) {
      const sy = base - (h * s) / 4;
      ctx.beginPath(); ctx.moveTo(x + 30, sy); ctx.lineTo(x + 390, sy - h * 0.05); ctx.stroke();
    }
    // Rim light on the top bench edge.
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(240, 168, 48, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x + 210, base - h * 1.05); ctx.lineTo(x + 330, base - h * 1.05); ctx.stroke();
    // Gantry crane silhouette on every second bench.
    if (i % 2 === 0) {
      ctx.strokeStyle = 'rgba(52, 44, 34, 0.65)';
      ctx.lineWidth = 3;
      const dx = x + 240, dy = base - h * 1.05;
      ctx.beginPath();
      ctx.moveTo(dx - 18, dy); ctx.lineTo(dx - 18, dy - 52);
      ctx.moveTo(dx + 18, dy); ctx.lineTo(dx + 18, dy - 52);
      ctx.moveTo(dx - 18, dy - 52); ctx.lineTo(dx + 52, dy - 52);
      ctx.moveTo(dx + 52, dy - 52); ctx.lineTo(dx + 52, dy - 30);
      ctx.moveTo(dx + 52, dy - 30); ctx.lineTo(dx + 40, dy - 30);
      ctx.moveTo(dx - 18, dy - 52); ctx.lineTo(dx - 30, dy - 20);
      ctx.stroke();
      ctx.fillStyle = 'rgba(240, 168, 48, 0.7)';
      ctx.beginPath(); ctx.arc(dx + 40, dy - 26, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}
