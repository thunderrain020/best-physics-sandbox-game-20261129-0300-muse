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
  g.addColorStop(1, '#4a3a28');
  ctx.fillStyle = g;
  ctx.fill();

  // Sunlit top bevel: a warm lit band along the ground surface, plus a
  // brighter hairline on top so the rim catches the golden-hour light.
  ctx.strokeStyle = 'rgba(240, 190, 110, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let x = x0; x <= x1; x += step) {
    const gy = groundHeight(world.biome, x);
    const sy = (gy - cam.y) * cam.zoom + ch / 2;
    const sx = (x - cam.x) * cam.zoom + cw / 2;
    if (x === x0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 225, 160, 0.75)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let x = x0; x <= x1; x += step) {
    const gy = groundHeight(world.biome, x);
    const sy = (gy - cam.y) * cam.zoom + ch / 2 - 2;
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

  // Moss ledges: green patches clinging to the rock face below the lip,
  // so the cliff reads as living quarry wall, not flat brown fill.
  for (let x = x0 + 30; x <= x1; x += 96) {
    const gy = groundHeight(world.biome, x);
    const sy = (gy - cam.y) * cam.zoom + ch / 2;
    const sx = (x - cam.x) * cam.zoom + cw / 2;
    const wob = ((x * 13) % 17) - 8;
    ctx.fillStyle = 'rgba(90, 130, 62, 0.75)';
    for (const [ox, oy, r] of [[-10, 26, 9], [4, 34, 11], [16, 28, 7]]) {
      ctx.beginPath(); ctx.arc(sx + ox + wob, sy + oy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(126, 200, 80, 0.4)';
    ctx.beginPath(); ctx.arc(sx + 4 + wob, sy + 30, 5, 0, Math.PI * 2); ctx.fill();
  }

  // Foliage shrubs: dark green tuft clusters breaking the rock line.
  for (let x = x0 + 60; x <= x1; x += 190) {
    const gy = groundHeight(world.biome, x);
    if (gy > 1500) continue;
    const sy = (gy - cam.y) * cam.zoom + ch / 2;
    const sx = (x - cam.x) * cam.zoom + cw / 2;
    ctx.fillStyle = 'rgba(74, 110, 58, 0.9)';
    for (const [ox, oy, r] of [[-8, -4, 6], [0, -8, 7], [8, -4, 6]]) {
      ctx.beginPath(); ctx.arc(sx + ox, sy + oy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(126, 200, 80, 0.55)';
    ctx.beginPath(); ctx.arc(sx, sy - 8, 3.5, 0, Math.PI * 2); ctx.fill();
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
