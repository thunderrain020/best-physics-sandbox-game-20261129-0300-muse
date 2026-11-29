// Scene renderer: composes all render layers into one frame (canvas).
import { drawBackdrop } from './backdrop.js';
import { drawTerrain } from './terrain.js';
import { drawProps } from './props.js';
import { drawMembers } from './truss.js';
import { drawPayloads } from './payloads.js';
import { drawCharacters } from './characters.js';
import { drawFx } from './fx.js';
import { drawRoute, drawAimGuide, drawFlightTrail } from './telegraph.js';
import { drawTargets } from './targets.js';
import { drawStressLabels, drawHoverLoad, drawForceArrows } from './stress-labels.js';
import { drawLighting, drawContactShadows, shakeOffset } from './lighting.js';
import { drawPill } from '../ui/pills.js';
import { flightTelemetry } from '../systems/flight.js';

export function renderScene(game) {
  const { canvas, state, world } = game;
  const ctx = canvas.getContext('2d');
  const cw = canvas.width, ch = canvas.height;
  const shake = shakeOffset(world, state.time);
  const cam = { x: world.cam.x + shake.x, y: world.cam.y + shake.y, zoom: world.cam.zoom };
  const view = { ctx, cam, cw, ch, time: state.time, state };
  drawBackdrop(ctx, world, view);
  drawTerrain(ctx, world, view);
  drawProps(ctx, world, view, 'far');
  drawProps(ctx, world, view, 'back');
  drawContactShadows(ctx, world, view);
  drawTargets(ctx, world, cam);
  drawMembers(ctx, world, view);
  drawPayloads(ctx, world, view);
  drawCharacters(ctx, world, view);
  drawFx(ctx, world.fx, view);
  drawRoute(ctx, world, view);
  drawAimGuide(ctx, world, view);
  drawFlightTrail(ctx, world, view);
  drawStressLabels(ctx, world, cam);
  drawForceArrows(ctx, world, cam);
  drawHoverLoad(ctx, world, cam);
  drawProps(ctx, world, view, 'front');
  drawLighting(ctx, world, view);

  // Seismic border pulse while a tremor is live: the quake reads as a
  // screen-edge tremor, not a floating mid-screen banner (V5 declutter).
  if (world.tremor && world.tremor.active) {
    const a = 0.22 + 0.14 * Math.sin(state.time * 6);
    ctx.save();
    ctx.globalAlpha = Math.max(0.08, a);
    ctx.strokeStyle = '#f0a830';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, cw - 6, ch - 6);
    ctx.restore();
  }

  // Crash Cam inset (failure report only): a zoomed re-render of the first
  // failed joint, bottom-right above the toolbar.
  if (state.showFailureReport && world.lastBreak && world.lastBreak.x !== undefined) {
    drawCrashCam(ctx, world, cw, ch);
  }

  // SNAP counter: bold slow-mo snap tally, top-centre (demo: SNAP x21).
  if ((world.snapCount || 0) > 0) {
    drawPill(ctx, (cw - 220) / 2, 10, 220, 28, `SNAP x${world.snapCount} · 0.25x`, { bg: 'rgba(12,16,26,0.92)', border: '#e63946', color: '#ff6b6b' });
  }

  // Winch tension + surge warning pill, below the HUD on the left.
  if ((world.winchTension || 0) > 0) {
    const wt = world.surge ? `WINCH ${world.winchTension}% TENSION · SURGE WARNING!` : `WINCH ${world.winchTension}% TENSION`;
    drawPill(ctx, 12, 46, 340, 26, wt, { bg: 'rgba(12,16,26,0.92)', border: '#f0a830', color: '#ffd166' });
  }

  // Bottom-left: at most ONE compact pill above the slim toolbar — the fix
  // hint wins; flight metrics only when there is no hint. No canvas pills
  // ever sit behind the DOM HUD (V3 clutter regression).
  const py = ch - 134;
  if (state.fixHint) {
    drawPill(ctx, 12, py, 340, 28, state.fixHint, { bg: 'rgba(12,16,26,0.92)', border: '#f0a830', color: '#ffd166' });
  } else {
    const ft = flightTelemetry(world);
    if (ft && (ft.flying || ft.landed)) {
      const metric = ft.landed
        ? `FLIGHT ${ft.range.toFixed(1)}m · APEX ${ft.apex.toFixed(1)}m · IMPACT ${ft.impact.toFixed(1)} m/s`
        : `FLIGHT ${ft.range.toFixed(1)}m · APEX ${ft.apex.toFixed(1)}m · ${ft.speed.toFixed(1)} m/s`;
      drawPill(ctx, 12, py, 460, 28, metric, { bg: 'rgba(12,16,26,0.92)', border: '#7ec850', color: '#bfe8a8' });
    }
  }
}

function drawCrashCam(ctx, world, cw, ch) {
  const lb = world.lastBreak;
  const iw = 220, ih = 140, ix = cw - iw - 12, iy = ch - ih - 108;
  ctx.save();
  ctx.fillStyle = 'rgba(12, 16, 26, 0.94)';
  ctx.fillRect(ix, iy, iw, ih);
  ctx.strokeStyle = '#f0a830';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(ix, iy, iw, ih);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 11px "Consolas", monospace';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(`CRASH CAM · ${lb.label || 'FIRST BREAK'}`, ix + 8, iy + 12);
  // Zoomed viewport on the break point, clipped to the inset. Zoom 1.0 so
  // the wreckage around the snap stays in frame; broken members draw as
  // dashed dark-red wreckage (drawMembers skips them).
  ctx.save();
  ctx.beginPath();
  ctx.rect(ix + 4, iy + 22, iw - 8, ih - 26);
  ctx.clip();
  ctx.fillStyle = '#241a10';
  ctx.fillRect(ix + 4, iy + 22, iw - 8, ih - 26);
  ctx.translate(ix + 4, iy + 22);
  drawMembers(ctx, world, { cam: { x: lb.x, y: lb.y, zoom: 1.0 }, cw: iw - 8, ch: ih - 26 });
  ctx.strokeStyle = 'rgba(230, 57, 70, 0.8)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 4]);
  for (const m of world.members) {
    if (!m.broken) continue;
    const a = world.nodes.get(m.a), b = world.nodes.get(m.b);
    if (!a || !b) continue;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    if (Math.hypot(mx - lb.x, my - lb.y) > 160) continue;
    const sa = { x: (a.x - lb.x) + (iw - 8) / 2, y: (a.y - lb.y) + (ih - 26) / 2 };
    const sb = { x: (b.x - lb.x) + (iw - 8) / 2, y: (b.y - lb.y) + (ih - 26) / 2 };
    ctx.beginPath(); ctx.moveTo(sa.x, sa.y); ctx.lineTo(sb.x, sb.y); ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
  // Crosshair + ring on the exact break point (inset centre).
  const cx = ix + iw / 2, cy = iy + 22 + (ih - 26) / 2;
  ctx.strokeStyle = '#e63946';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 24, cy); ctx.lineTo(cx - 10, cy);
  ctx.moveTo(cx + 10, cy); ctx.lineTo(cx + 24, cy);
  ctx.moveTo(cx, cy - 24); ctx.lineTo(cx, cy - 10);
  ctx.moveTo(cx, cy + 10); ctx.lineTo(cx, cy + 24);
  ctx.stroke();
  ctx.restore();
}
