// Sky gradient, distant mesas, sun/glow, ambient dust motes.
import { zonePalette } from '../data/palette.js';

export function drawBackdrop(ctx, world, view) {
  const { cw, ch } = view;
  const zone = zonePalette(world.biome.zone || 0);
  const g = ctx.createLinearGradient(0, 0, 0, ch);
  g.addColorStop(0, zone.sky[0]);
  g.addColorStop(0.7, zone.sky[1]);
  g.addColorStop(1, '#2e3a4e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, cw, ch);

  // Distant silhouette mesas (parallax by camera).
  ctx.save();
  ctx.fillStyle = 'rgba(20, 18, 26, 0.55)';
  const off = (world.cam.x * 0.2) % 480;
  for (let i = -1; i < 5; i++) {
    const x = i * 480 - off;
    const h = 120 + ((i * 53) % 70);
    ctx.beginPath();
    ctx.moveTo(x, ch * 0.72);
    ctx.lineTo(x + 60, ch * 0.72 - h);
    ctx.lineTo(x + 180, ch * 0.72 - h * 0.82);
    ctx.lineTo(x + 300, ch * 0.72 - h * 0.6);
    ctx.lineTo(x + 420, ch * 0.72);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Warm survey-lamp glow top-right.
  const rg = ctx.createRadialGradient(cw - 180, 90, 10, cw - 180, 90, 260);
  rg.addColorStop(0, 'rgba(240, 168, 48, 0.20)');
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
