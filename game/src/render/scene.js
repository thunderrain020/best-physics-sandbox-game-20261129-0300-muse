// Scene renderer: composes all render layers into one frame (canvas).
import { drawBackdrop } from './backdrop.js';
import { drawTerrain } from './terrain.js';
import { drawProps } from './props.js';
import { drawMembers } from './truss.js';
import { drawPayloads } from './payloads.js';
import { drawCharacters } from './characters.js';
import { drawFx } from './fx.js';
import { drawRoute, drawAimGuide } from './telegraph.js';
import { drawLighting, drawContactShadows, shakeOffset } from './lighting.js';
import { drawPill, pillWidth } from '../ui/pills.js';

// Stage markers: the biome's own contract hardware, drawn from its data —
// beacon (spire), hopper (catapult), depot (gorge/finale), demo line (viaduct),
// ledge (overhang). Distinct silhouettes so stages never read as one bridge.
function drawStageMarkers(ctx, world, view) {
  const { cam, cw, ch } = view;
  const B = world.biome;
  const toS = (x, y) => ({ x: (x - cam.x) * cam.zoom + cw / 2, y: (y - cam.y) * cam.zoom + ch / 2 });
  ctx.save();
  if (B.beacon) {
    const s = toS(B.beacon.x, B.beacon.y);
    ctx.strokeStyle = '#f0a830';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(s.x, s.y + 150); ctx.lineTo(s.x, s.y); ctx.stroke();
    ctx.fillStyle = '#f0a830';
    ctx.beginPath();
    ctx.moveTo(s.x, s.y - 16); ctx.lineTo(s.x + 12, s.y); ctx.lineTo(s.x, s.y + 16); ctx.lineTo(s.x - 12, s.y);
    ctx.closePath(); ctx.fill();
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f0a830';
    ctx.fillText('BEACON', s.x, s.y - 30);
  }
  if (B.hopper) {
    const s = toS(B.hopper.x, B.hopper.y);
    ctx.fillStyle = '#5a6a7a';
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x - 55, s.y - 34); ctx.lineTo(s.x + 55, s.y - 34);
    ctx.lineTo(s.x + 32, s.y + 6); ctx.lineTo(s.x - 32, s.y + 6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#d9a441';
    ctx.fillText('HOPPER', s.x, s.y - 48);
  }
  if (B.depot) {
    const s = toS(B.depot.x, B.depot.y);
    ctx.fillStyle = '#8a6a24';
    ctx.fillRect(s.x - B.depot.w / 2, s.y - 10, B.depot.w, 10);
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2;
    ctx.strokeRect(s.x - B.depot.w / 2, s.y - 10, B.depot.w, 10);
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#d9a441';
    ctx.fillText('EAST DEPOT', s.x, s.y - 24);
  }
  if (B.demoLine) {
    const s = toS(0, B.demoLine.y);
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(0, s.y); ctx.lineTo(cw, s.y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e63946';
    ctx.fillText('DEMO LINE — COLLAPSE BELOW', 14, s.y - 12);
  }
  if (B.ledge) {
    const s = toS(B.ledge.x, B.ledge.y);
    ctx.fillStyle = '#9ac8e8';
    ctx.beginPath(); ctx.arc(s.x, s.y - 14, 6, 0, Math.PI * 2); ctx.fill();
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#9ac8e8';
    ctx.fillText('LEDGE', s.x, s.y - 32);
  }
  ctx.restore();
}

export function renderScene(game) {
  const { canvas, state, world } = game;
  const ctx = canvas.getContext('2d');
  const cw = canvas.width, ch = canvas.height;
  const shake = shakeOffset(world, state.time);
  const cam = { x: world.cam.x + shake.x, y: world.cam.y + shake.y, zoom: world.cam.zoom };
  const view = { ctx, cam, cw, ch, time: state.time, state };
  drawBackdrop(ctx, world, view);
  drawTerrain(ctx, world, view);
  drawStageMarkers(ctx, world, view);
  drawProps(ctx, world, view, 'far');
  drawProps(ctx, world, view, 'back');
  drawContactShadows(ctx, world, view);
  drawMembers(ctx, world, view);
  drawPayloads(ctx, world, view);
  drawCharacters(ctx, world, view);
  drawFx(ctx, world.fx, view);
  drawRoute(ctx, world, view);
  drawAimGuide(ctx, world, view);
  drawProps(ctx, world, view, 'front');
  drawLighting(ctx, world, view);

  // Canvas pills: mode + route (top row, below the DOM HUD — never under the toolbar).
  // GOALS and HEAT live ONLY in the DOM HUD (hud.js) — never duplicated on canvas.
  const modeLabel = state.mode === 'sim' ? 'SIMULATING — SPACE to stop' : state.mode === 'build' ? 'BUILD — drag between nodes' : state.mode.toUpperCase();
  drawPill(ctx, 12, 48, 320, 28, modeLabel, { bg: 'rgba(12,16,26,0.92)' });
  if (world.route) {
    drawPill(ctx, 12, 12, 260, 28, 'ROUTE: live load-path', { bg: 'rgba(12,16,26,0.92)' });
  }
  // Contract badge: the stage's current goal, top-right below the DOM HUD.
  const goals = world.goals || [];
  const open = goals.find((g) => !g.done) || goals[0];
  if (open) {
    const text = `CONTRACT: ${open.text}`;
    const w = Math.min(560, pillWidth(ctx, text));
    drawPill(ctx, cw - w - 12, 48, w, 28, text, { bg: 'rgba(12,16,26,0.92)' });
  }
  // Slim hover tooltip: one member's live kN load, pinned to the cursor.
  if (world.hover && state.mode === 'build') {
    const hw = pillWidth(ctx, world.hover.text, 'bold 12px "Trebuchet MS", sans-serif');
    const hx = Math.max(8, Math.min(cw - hw - 8, world.hover.x + 14));
    const hy = Math.max(52, Math.min(ch - 40, world.hover.y + 16));
    drawPill(ctx, hx, hy, hw, 26, world.hover.text, { bg: 'rgba(12,16,26,0.95)', font: 'bold 12px "Trebuchet MS", sans-serif' });
  }
}
