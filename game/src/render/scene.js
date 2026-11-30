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
import { drawPill } from '../ui/pills.js';
import { drawStressLabels } from './stress-labels.js';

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
  drawMembers(ctx, world, view);
  drawStressLabels(ctx, world, view);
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
  if (world.biome.job) {
    drawPill(ctx, 12, 84, 320, 28, 'SIDE JOB: ' + world.biome.job, { bg: 'rgba(12,16,26,0.92)', color: '#ffd166' });
  }
  if (world.route) {
    drawPill(ctx, 12, 12, 260, 28, 'ROUTE: live load-path', { bg: 'rgba(12,16,26,0.92)' });
  }
}
