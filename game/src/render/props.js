// World props: crates, lanterns, scaffolding, pennants, tripods, mesas.
import { propDef } from '../data/props.js';
import { groundHeight } from '../data/biomes.js';

export function drawProps(ctx, world, view, layer) {
  const { cam, cw, ch } = view;
  for (const p of world.props || []) {
    if (p.layer !== layer) continue;
    const def = propDef(p.kind);
    const w = def.w * p.s, h = def.h * p.s;
    const gy = propGroundY(world, p);
    const sx = (p.x - cam.x) * cam.zoom + cw / 2;
    const sy = (gy - cam.y) * cam.zoom + ch / 2 - h / 2;
    const alpha = layer === 'far' ? 0.5 : layer === 'back' ? 0.8 : 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    drawPropShape(ctx, p.kind, sx, sy, w, h, def.color, p.seed);
    ctx.restore();
  }
}

function propGroundY(world, p) {
  // Far mesas float on the horizon line; near props sit on the terrain surface.
  if (p.layer === 'far') return 430;
  const gy = groundHeight(world.biome, p.x);
  return gy > 1500 ? 560 : gy;
}

function drawPropShape(ctx, kind, x, y, w, h, color, seed) {
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 1.5;
  switch (kind) {
    case 'crate':
      ctx.fillRect(x - w / 2, y - h / 2, w, h);
      ctx.strokeRect(x - w / 2, y - h / 2, w, h);
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y - h / 2); ctx.lineTo(x + w / 2, y + h / 2);
      ctx.moveTo(x + w / 2, y - h / 2); ctx.lineTo(x - w / 2, y + h / 2);
      ctx.stroke();
      break;
    case 'lantern':
      ctx.beginPath(); ctx.arc(x, y, w / 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f0a830';
      ctx.beginPath(); ctx.arc(x, y, w / 4, 0, Math.PI * 2); ctx.fill();
      break;
    case 'keg':
    case 'barrel':
      ctx.beginPath(); ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - w / 2, y - h / 5); ctx.lineTo(x + w / 2, y - h / 5); ctx.stroke();
      break;
    case 'pennant':
      ctx.beginPath(); ctx.moveTo(x, y - h / 2); ctx.lineTo(x + w, y); ctx.lineTo(x, y + h / 2); ctx.closePath(); ctx.fill();
      break;
    case 'tripod':
      ctx.beginPath();
      ctx.moveTo(x, y - h / 2);
      ctx.lineTo(x - w / 2, y + h / 2); ctx.lineTo(x, y + h / 4); ctx.lineTo(x + w / 2, y + h / 2);
      ctx.closePath(); ctx.fill();
      break;
    case 'sleeper':
      ctx.fillRect(x - w / 2, y - h / 2, w, h);
      break;
    case 'scaffold':
      ctx.strokeRect(x - w / 2, y - h / 2, w, h);
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y - h / 2); ctx.lineTo(x + w / 2, y + h / 2);
      ctx.moveTo(x + w / 2, y - h / 2); ctx.lineTo(x - w / 2, y + h / 2);
      ctx.stroke();
      break;
    case 'hook':
      ctx.beginPath(); ctx.arc(x, y, w / 2, 0.3, Math.PI * 1.6); ctx.stroke();
      break;
    case 'sign':
      ctx.fillRect(x - w / 2, y - h / 2, w, h);
      ctx.strokeRect(x - w / 2, y - h / 2, w, h);
      break;
    case 'mesa':
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y + h / 2);
      ctx.lineTo(x - w / 3, y - h / 2);
      ctx.lineTo(x + w / 3, y - h / 2);
      ctx.lineTo(x + w / 2, y + h / 2);
      ctx.closePath(); ctx.fill();
      break;
    case 'derrick': {
      // Winch derrick: A-frame tower, cross-bracing, pulley wheel on top.
      ctx.strokeStyle = color; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y + h / 2); ctx.lineTo(x, y - h / 2); ctx.lineTo(x + w / 2, y + h / 2);
      ctx.moveTo(x - w / 3, y + h / 4); ctx.lineTo(x + w / 3, y + h / 4);
      ctx.moveTo(x - w / 4, y); ctx.lineTo(x + w / 4, y);
      ctx.moveTo(x - w / 2, y + h / 2); ctx.lineTo(x + w / 4, y);
      ctx.moveTo(x + w / 2, y + h / 2); ctx.lineTo(x - w / 4, y);
      ctx.stroke();
      ctx.fillStyle = '#3a3f48';
      ctx.beginPath(); ctx.arc(x, y - h / 2, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f0a830';
      ctx.beginPath(); ctx.arc(x, y - h / 2, 3, 0, Math.PI * 2); ctx.fill();
      // Hanging cable + hook.
      ctx.strokeStyle = '#5a7a9a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y - h / 2 + 7); ctx.lineTo(x, y - h / 4); ctx.stroke();
      break;
    }
    case 'hopper': {
      // Ore hopper: trapezoid bin on four legs, heaped with ore.
      ctx.fillStyle = '#6a4a2a';
      ctx.beginPath(); ctx.arc(x, y - h / 2, w / 3, Math.PI, 0); ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y - h / 2); ctx.lineTo(x + w / 2, y - h / 2);
      ctx.lineTo(x + w / 4, y + h / 2); ctx.lineTo(x - w / 4, y + h / 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - w / 4, y); ctx.lineTo(x + w / 4, y);
      ctx.moveTo(x - w / 2, y + h / 2); ctx.lineTo(x - w / 3, y + h / 2 + 8);
      ctx.moveTo(x + w / 2, y + h / 2); ctx.lineTo(x + w / 3, y + h / 2 + 8);
      ctx.stroke();
      break;
    }
    case 'beacon': {
      // Warning beacon: striped pole, glowing red lamp, hazard base.
      ctx.fillStyle = '#3a3f48';
      ctx.fillRect(x - 3, y - h / 2 + 8, 6, h - 8);
      ctx.fillStyle = '#e8e2d4';
      ctx.fillRect(x - 3, y - h / 2 + 14, 6, 5);
      ctx.fillStyle = '#e63946';
      ctx.beginPath(); ctx.arc(x, y - h / 2 + 2, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(230, 57, 70, 0.35)';
      ctx.beginPath(); ctx.arc(x, y - h / 2 + 2, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f0a830';
      ctx.fillRect(x - 9, y + h / 2 - 4, 18, 4);
      break;
    }
    default:
      ctx.fillRect(x - w / 2, y - h / 2, w, h);
      break;
  }
}
