// Sky gradient, distant mesas, sun/glow, ambient dust motes.
import { zonePalette } from '../data/palette.js';

export function drawBackdrop(ctx, world, view) {
  const { cw, ch } = view;
  const zone = zonePalette(world.biome.zone || 0);
  const g = ctx.createLinearGradient(0, 0, 0, ch);
  g.addColorStop(0, zone.sky[0]);
  g.addColorStop(0.7, zone.sky[1]);
  g.addColorStop(1, zone.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, cw, ch);

  // Distant jagged stratified mesas (parallax by camera) + haze band.
  ctx.save();
  const off = (world.cam.x * 0.2) % 480;
  for (let i = -1; i < 5; i++) {
    const x = i * 480 - off;
    const h = 120 + ((i * 53) % 70);
    const base = ch * 0.72;
    ctx.fillStyle = 'rgba(52, 44, 34, 0.62)';
    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.lineTo(x + 40, base - h * 0.55);
    ctx.lineTo(x + 70, base - h * 0.55);
    ctx.lineTo(x + 110, base - h);
    ctx.lineTo(x + 190, base - h);
    ctx.lineTo(x + 230, base - h * 0.7);
    ctx.lineTo(x + 290, base - h * 0.78);
    ctx.lineTo(x + 360, base - h * 0.45);
    ctx.lineTo(x + 420, base);
    ctx.closePath();
    ctx.fill();
    // Strata lines across the mesa face.
    ctx.strokeStyle = 'rgba(232, 226, 212, 0.10)';
    ctx.lineWidth = 1.5;
    for (let s = 1; s <= 3; s++) {
      const sy = base - (h * s) / 4;
      ctx.beginPath();
      ctx.moveTo(x + 30, sy);
      ctx.lineTo(x + 390, sy - h * 0.05);
      ctx.stroke();
    }
    // Rim light on the mesa top edge.
    ctx.strokeStyle = 'rgba(240, 168, 48, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x + 110, base - h);
    ctx.lineTo(x + 190, base - h);
    ctx.stroke();
    // Distant quarry derrick silhouette on every second mesa.
    if (i % 2 === 0) {
      ctx.strokeStyle = 'rgba(52, 44, 34, 0.65)';
      ctx.lineWidth = 3;
      const dx = x + 240, dy = base - h * 0.78;
      ctx.beginPath();
      ctx.moveTo(dx, dy); ctx.lineTo(dx, dy - 46);
      ctx.moveTo(dx, dy - 46); ctx.lineTo(dx + 34, dy - 18);
      ctx.moveTo(dx, dy - 46); ctx.lineTo(dx - 20, dy - 30);
      ctx.stroke();
    }
  }
  ctx.restore();
  // Atmospheric haze band above the horizon.
  const hg = ctx.createLinearGradient(0, ch * 0.55, 0, ch * 0.75);
  hg.addColorStop(0, 'rgba(240, 168, 48, 0)');
  hg.addColorStop(0.5, 'rgba(240, 168, 48, 0.14)');
  hg.addColorStop(1, 'rgba(240, 168, 48, 0)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, ch * 0.55, cw, ch * 0.2);

  // Warm survey-lamp glow top-right, stronger now the sky is sunlit.
  const rg = ctx.createRadialGradient(cw - 180, 90, 10, cw - 180, 90, 260);
  rg.addColorStop(0, 'rgba(255, 214, 120, 0.42)');
  rg.addColorStop(1, 'rgba(240, 168, 48, 0)');
  ctx.fillStyle = rg;
  ctx.fillRect(cw - 440, 0, 440, 340);

  // Ambient dust motes.
  ctx.save();
  ctx.fillStyle = 'rgba(232, 226, 212, 0.16)';
  const t = view.time || 0;
  for (let i = 0; i < 26; i++) {
    const x = ((i * 197 + t * 12) % (cw + 40)) - 20;
    const y = ((i * 131 + t * 5) % (ch * 0.8)) + 30;
    ctx.beginPath();
    ctx.arc(x, y, 1.4 + (i % 3) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
