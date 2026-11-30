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

  // FIX #2: bright ledge rim along the ground surface so the built structure
  // reads anchored on a lit edge, not dumped into a flat dark void.
  ctx.strokeStyle = 'rgba(232, 226, 212, 0.38)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let x = x0; x <= x1; x += step) {
    const gy = groundHeight(world.biome, x);
    const sy = (gy - cam.y) * cam.zoom + ch / 2;
    const sx = (x - cam.x) * cam.zoom + cw / 2;
    if (x === x0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let x = x0; x <= x1; x += step) {
    const gy = groundHeight(world.biome, x) + 5;
    const sy = (gy - cam.y) * cam.zoom + ch / 2;
    const sx = (x - cam.x) * cam.zoom + cw / 2;
    if (x === x0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  }
  ctx.stroke();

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

  // Diagonal bedrock hatching + cracks.
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 1.5;
  for (let x = x0; x <= x1; x += 46) {
    const gy = groundHeight(world.biome, x);
    const sy = (gy - cam.y) * cam.zoom + ch / 2;
    const sx = (x - cam.x) * cam.zoom + cw / 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy + 14);
    ctx.lineTo(sx + 18, sy + 34);
    ctx.stroke();
  }
  // Mineral veins (copper/amber).
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.35)';
  ctx.lineWidth = 2;
  for (let x = x0 + 20; x <= x1; x += 130) {
    const gy = groundHeight(world.biome, x);
    const sy = (gy - cam.y) * cam.zoom + ch / 2;
    const sx = (x - cam.x) * cam.zoom + cw / 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy + 22);
    ctx.lineTo(sx + 26, sy + 52);
    ctx.lineTo(sx + 18, sy + 78);
    ctx.stroke();
  }

  // Grass / gravel lip: tufts + gravel dots along the surface.
  ctx.strokeStyle = '#6a8a4a';
  ctx.lineWidth = 2.5;
  for (let x = x0; x <= x1; x += 14) {
    const gy = groundHeight(world.biome, x);
    const sy = (gy - cam.y) * cam.zoom + ch / 2;
    const sx = (x - cam.x) * cam.zoom + cw / 2;
    const lean = ((x * 7) % 5) - 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + lean, sy - 7);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(232, 226, 212, 0.35)';
  for (let x = x0 + 6; x <= x1; x += 22) {
    const gy = groundHeight(world.biome, x);
    const sy = (gy - cam.y) * cam.zoom + ch / 2;
    const sx = (x - cam.x) * cam.zoom + cw / 2;
    ctx.beginPath(); ctx.arc(sx, sy + 3, 1.6, 0, Math.PI * 2); ctx.fill();
  }

  // Anchor pins with bolted gusset plates.
  for (const a of world.biome.anchors || []) {
    const sx = (a.x - cam.x) * cam.zoom + cw / 2;
    const sy = (a.y - cam.y) * cam.zoom + ch / 2;
    ctx.fillStyle = '#8a6a24';
    ctx.fillRect(sx - 12, sy - 12, 24, 24);
    ctx.strokeStyle = '#5a3a1a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx - 12, sy - 12, 24, 24);
    ctx.fillStyle = '#d9a441';
    for (const [bx, by] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) {
      ctx.beginPath(); ctx.arc(sx + bx, sy + by, 2.2, 0, Math.PI * 2); ctx.fill();
    }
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
