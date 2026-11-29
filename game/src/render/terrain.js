// Sedimentary canyon terrain: strata bands, bedrock hatching, grass/gravel lip.
import { groundHeight } from '../data/biomes.js';
import { zonePalette } from '../data/palette.js';

export function drawTerrain(ctx, world, view) {
  const { cam, cw, ch } = view;
  const zone = zonePalette(world.biome.zone || 0);
  const x0 = cam.x - cw / 2 / cam.zoom - 60;
  const x1 = cam.x + cw / 2 / cam.zoom + 60;
  const step = 8;

  ctx.save();
  // Main rock body.
  ctx.beginPath();
  ctx.moveTo(x0, ch + 200);
  for (let x = x0; x <= x1; x += step) {
    const gy = groundHeight(world.biome, x);
    const sy = (gy - cam.y) * cam.zoom + ch / 2;
    ctx.lineTo((x - cam.x) * cam.zoom + cw / 2, sy);
  }
  ctx.lineTo(x1, ch + 200);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, ch * 0.5, 0, ch);
  g.addColorStop(0, zone.rock);
  g.addColorStop(1, '#2a2118');
  ctx.fillStyle = g;
  ctx.fill();

  // Sedimentary strata lines.
  ctx.strokeStyle = 'rgba(232, 226, 212, 0.14)';
  ctx.lineWidth = 1.5;
  for (let b = 0; b < 4; b++) {
    ctx.beginPath();
    for (let x = x0; x <= x1; x += step) {
      const gy = groundHeight(world.biome, x) + 26 + b * 34;
      const sy = (gy - cam.y) * cam.zoom + ch / 2;
      const sx = (x - cam.x) * cam.zoom + cw / 2;
      if (x === x0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }

  // Grass / gravel lip along the surface.
  ctx.strokeStyle = '#6a8a4a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let x = x0; x <= x1; x += step) {
    const gy = groundHeight(world.biome, x);
    const sy = (gy - cam.y) * cam.zoom + ch / 2;
    const sx = (x - cam.x) * cam.zoom + cw / 2;
    if (x === x0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  }
  ctx.stroke();

  // Anchor pins.
  for (const a of world.biome.anchors || []) {
    const sx = (a.x - cam.x) * cam.zoom + cw / 2;
    const sy = (a.y - cam.y) * cam.zoom + ch / 2;
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(sx, sy, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6a24';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#1a1408';
    ctx.beginPath();
    ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
