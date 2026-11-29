// Payload rendering: boulders, carts, wrecking balls, barrels, crates, rigs, wheels, charges.
import { drawToyPayload } from './payload-toys.js';
export function drawPayloads(ctx, world, view) {
  const { cam, cw, ch } = view;
  for (const p of world.payloads) {
    const sx = (p.x - cam.x) * cam.zoom + cw / 2;
    const sy = (p.y - cam.y) * cam.zoom + ch / 2;
    const r = p.radius * cam.zoom;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(sx, sy + r * 0.85, r * 0.9, r * 0.28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(p.angle || 0);
    drawPayloadShape(ctx, p, r);
    ctx.restore();
  }
  for (const w of world.wheels) {
    const sx = (w.x - cam.x) * cam.zoom + cw / 2;
    const sy = (w.y - cam.y) * cam.zoom + ch / 2;
    const r = w.radius * cam.zoom;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(w.angle || 0);
    ctx.fillStyle = '#2a2e36';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7c8b9e'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#d9a441';
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke();
    }
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  for (const c of world.charges) {
    if (c.detonated) continue;
    const sx = (c.x - cam.x) * cam.zoom + cw / 2;
    const sy = (c.y - cam.y) * cam.zoom + ch / 2;
    const blink = 0.5 + 0.5 * Math.sin((view.time || 0) * 6 + c.blink);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.fillStyle = '#e63946';
    ctx.fillRect(-8, -6, 16, 12);
    ctx.strokeStyle = '#8a1f2a'; ctx.lineWidth = 1.5; ctx.strokeRect(-8, -6, 16, 12);
    ctx.fillStyle = blink > 0.6 ? '#ffd23e' : '#7a1010';
    ctx.beginPath(); ctx.arc(0, -9, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function drawPayloadShape(ctx, p, r) {
  ctx.fillStyle = p.color;
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  switch (p.kind) {
    case 'boulder':
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Granite facets: crack lines + specular highlight + shaded base.
      ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r * 0.2); ctx.lineTo(0, r * 0.3); ctx.lineTo(r * 0.45, -r * 0.1);
      ctx.moveTo(-r * 0.2, -r * 0.6); ctx.lineTo(r * 0.1, -r * 0.15);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath(); ctx.arc(-r * 0.32, -r * 0.38, r * 0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath(); ctx.arc(r * 0.25, r * 0.35, r * 0.45, 0, Math.PI * 2); ctx.fill();
      break;
    case 'cart':
      ctx.fillRect(-r, -r * 0.7, r * 2, r * 1.1);
      ctx.strokeRect(-r, -r * 0.7, r * 2, r * 1.1);
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(-r * 0.8, -r * 0.7, r * 1.6, r * 0.4);
      ctx.fillStyle = '#2a2e36';
      ctx.beginPath(); ctx.arc(-r * 0.55, r * 0.75, r * 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(r * 0.55, r * 0.75, r * 0.28, 0, Math.PI * 2); ctx.fill();
      break;
    case 'ball':
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.beginPath(); ctx.arc(-r * 0.35, -r * 0.4, r * 0.3, 0, Math.PI * 2); ctx.fill();
      break;
    case 'barrel':
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd23e';
      ctx.font = `bold ${Math.max(10, r)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('!', 0, 1);
      break;
    case 'crate':
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.strokeRect(-r, -r, r * 2, r * 2);
      ctx.beginPath(); ctx.moveTo(-r, -r); ctx.lineTo(r, r); ctx.moveTo(r, -r); ctx.lineTo(-r, r); ctx.stroke();
      break;
    case 'rig':
      ctx.fillRect(-r, -r * 0.6, r * 2, r * 1.2);
      ctx.strokeRect(-r, -r * 0.6, r * 2, r * 1.2);
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(-r * 0.3, -r * 1.2, r * 0.6, r * 0.6);
      break;
    case 'balloon': case 'ram': case 'winch': case 'thrust':
      drawToyPayload(ctx, p, r);
      break;
    default:
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      break;
  }
}
