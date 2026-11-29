// Stratified quarry terrain: stepped cuts, rubble talus, strata bands,
// bedrock hatching, mineral veins, moss ledges, masonry piers.
import { groundHeight } from '../data/biomes.js';
import { zonePalette } from '../data/palette.js';

export function drawTerrain(ctx, world, view) {
  const { cam, cw, ch } = view;
  const zone = zonePalette(world.biome.zone || 0);
  const x0 = cam.x - cw / 2 / cam.zoom - 60;
  const x1 = cam.x + cw / 2 / cam.zoom + 60;
  const step = 8;
  const surf = (x, dy) => {
    const gy = groundHeight(world.biome, x) + (dy || 0);
    return [(x - cam.x) * cam.zoom + cw / 2, (gy - cam.y) * cam.zoom + ch / 2];
  };

  ctx.save();
  // Drafting-grid sky (V7).
  ctx.strokeStyle = 'rgba(232, 226, 212, 0.05)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx <= cw; gx += 64) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, ch * 0.55); ctx.stroke(); }
  for (let gy = 0; gy <= ch * 0.55; gy += 64) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(cw, gy); ctx.stroke(); }
  // Main rock body.
  ctx.beginPath();
  ctx.moveTo(x0, ch + 200);
  for (let x = x0; x <= x1; x += step) {
    const [sx, sy] = surf(x, 0);
    ctx.lineTo(sx, sy);
  }
  ctx.lineTo(x1, ch + 200);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, ch * 0.5, 0, ch);
  g.addColorStop(0, zone.rock);
  g.addColorStop(1, '#4a3a28');
  ctx.fillStyle = g;
  ctx.fill();

  const trace = (dy, color, width) => {
    ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.beginPath();
    for (let x = x0; x <= x1; x += step) {
      const [sx, sy] = surf(x, dy);
      if (x === x0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  };
  trace(0, 'rgba(240, 190, 110, 0.55)', 4);
  trace(-2, 'rgba(255, 225, 160, 0.75)', 1.5);
  for (let b = 0; b < 4; b++) trace(26 + b * 34, 'rgba(232, 226, 212, 0.14)', 1.5);

  // Bedrock hatching + cracks.
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 1.5;
  for (let x = x0; x <= x1; x += 46) {
    const [sx, sy] = surf(x, 0);
    ctx.beginPath(); ctx.moveTo(sx, sy + 14); ctx.lineTo(sx + 18, sy + 34); ctx.stroke();
  }
  // Mineral veins.
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.35)'; ctx.lineWidth = 2;
  for (let x = x0 + 20; x <= x1; x += 130) {
    const [sx, sy] = surf(x, 0);
    ctx.beginPath(); ctx.moveTo(sx, sy + 22); ctx.lineTo(sx + 26, sy + 52); ctx.lineTo(sx + 18, sy + 78); ctx.stroke();
  }

  // Stepped quarry cuts.
  for (let x = x0 + 40; x <= x1; x += 110) {
    const [sx, sy] = surf(x, 0);
    if (groundHeight(world.biome, x) > 1500) continue;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(sx, sy - 4, 46, 10);
    ctx.fillStyle = 'rgba(255, 225, 160, 0.35)';
    ctx.fillRect(sx, sy - 6, 46, 2);
  }

  // Rubble talus.
  for (let x = x0 + 70; x <= x1; x += 150) {
    const [sx, sy] = surf(x, 0);
    if (groundHeight(world.biome, x) > 1500) continue;
    for (const [ox, oy, r] of [[-14, -4, 6], [0, -8, 8], [14, -3, 5], [6, -1, 4]]) {
      ctx.fillStyle = 'rgba(90, 78, 64, 0.9)';
      ctx.beginPath(); ctx.arc(sx + ox, sy + oy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(232, 226, 212, 0.25)';
      ctx.beginPath(); ctx.arc(sx + ox - 2, sy + oy - 2, r * 0.4, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Debris chunks half-buried near the surface.
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1.5;
  for (let x = x0 + 100; x <= x1; x += 210) {
    const [sx, sy] = surf(x, 0);
    if (groundHeight(world.biome, x) > 1500) continue;
    ctx.fillStyle = '#6a5a48';
    ctx.beginPath();
    ctx.moveTo(sx - 10, sy - 2); ctx.lineTo(sx - 2, sy - 12); ctx.lineTo(sx + 10, sy - 6); ctx.lineTo(sx + 6, sy + 2); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  // Grass / gravel lip.
  ctx.strokeStyle = '#6a8a4a'; ctx.lineWidth = 2.5;
  for (let x = x0; x <= x1; x += 14) {
    const [sx, sy] = surf(x, 0);
    const lean = ((x * 7) % 5) - 2;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + lean, sy - 7); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(232, 226, 212, 0.35)';
  for (let x = x0 + 6; x <= x1; x += 22) {
    const [sx, sy] = surf(x, 0);
    ctx.beginPath(); ctx.arc(sx, sy + 3, 1.6, 0, Math.PI * 2); ctx.fill();
  }

  // Moss ledges.
  for (let x = x0 + 30; x <= x1; x += 96) {
    const [sx, sy] = surf(x, 0);
    const wob = ((x * 13) % 17) - 8;
    ctx.fillStyle = 'rgba(90, 130, 62, 0.75)';
    for (const [ox, oy, r] of [[-10, 26, 9], [4, 34, 11], [16, 28, 7]]) {
      ctx.beginPath(); ctx.arc(sx + ox + wob, sy + oy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(126, 200, 80, 0.4)';
    ctx.beginPath(); ctx.arc(sx + 4 + wob, sy + 30, 5, 0, Math.PI * 2); ctx.fill();
  }

  // Riveted masonry piers (V7).
  for (let x = x0 + 120; x <= x1; x += 420) {
    const [sx, sy] = surf(x, 0);
    if (groundHeight(world.biome, x) > 1500) continue;
    ctx.fillStyle = '#7a5a44';
    ctx.fillRect(sx - 16, sy - 44, 32, 44);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1;
    for (let r = 0; r < 4; r++) { ctx.beginPath(); ctx.moveTo(sx - 16, sy - 33 + r * 11); ctx.lineTo(sx + 16, sy - 33 + r * 11); ctx.stroke(); }
    ctx.fillStyle = '#d9a441';
    for (const [bx, by] of [[-10, -38], [10, -38], [-10, -6], [10, -6]]) { ctx.beginPath(); ctx.arc(sx + bx, sy + by, 2, 0, Math.PI * 2); ctx.fill(); }
  }

  // Anchor pins.
  for (const a of world.biome.anchors || []) {
    const sx = (a.x - cam.x) * cam.zoom + cw / 2;
    const sy = (a.y - cam.y) * cam.zoom + ch / 2;
    ctx.fillStyle = '#8a6a24';
    ctx.fillRect(sx - 12, sy - 12, 24, 24);
    ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 1.5;
    ctx.strokeRect(sx - 12, sy - 12, 24, 24);
    ctx.fillStyle = '#d9a441';
    for (const [bx, by] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) {
      ctx.beginPath(); ctx.arc(sx + bx, sy + by, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.arc(sx, sy, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6a24'; ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#1a1408';
    ctx.beginPath(); ctx.arc(sx, sy, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
