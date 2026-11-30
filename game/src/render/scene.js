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
  drawPayloads(ctx, world, view);
  drawCharacters(ctx, world, view);
  drawFx(ctx, world.fx, view);
  drawRoute(ctx, world, view);
  drawAimGuide(ctx, world, view);
  drawProps(ctx, world, view, 'front');
  drawLighting(ctx, world, view);

  // FIX #1: ONE slim measured corner pill (mode + goal status) — no wide
  // banners, no ROUTE pill over the scene. GOALS and HEAT live in the DOM HUD.
  const goals = world.goals || [];
  const done = goals.filter((g) => g.done).length;
  const modeLabel = state.mode === 'sim' ? `SIMULATING · GOALS ${done}/${goals.length} — SPACE to stop` : state.mode === 'build' ? `BUILD · GOALS ${done}/${goals.length} — drag between nodes` : state.mode.toUpperCase();
  const pw = Math.min(430, pillWidth(ctx, modeLabel, 'bold 13px "Trebuchet MS", sans-serif'));
  drawPill(ctx, 12, 46, pw, 24, modeLabel, { bg: 'rgba(12,16,26,0.92)' });
}
