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
import { drawStressLabels, drawHoverLoad } from './stress-labels.js';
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
  drawHoverLoad(ctx, world, cam);
  drawProps(ctx, world, view, 'front');
  drawLighting(ctx, world, view);

  // Bottom-left: at most ONE compact pill above the slim toolbar — the fix
  // hint wins; flight metrics only when there is no hint. No canvas pills
  // ever sit behind the DOM HUD (V3 clutter regression).
  const py = ch - 80;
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
