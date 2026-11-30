// Deterministic screenshot modes (?shot=cover|title|draft|victory).
// Each shot is a DIFFERENT live-play stage — no modal in any slot:
//   cover   -> stage 0 Gorge Span (quake collapse, event banner in HUD)
//   title   -> stage 2 Quarry Catapult (counterweight launch)
//   draft   -> stage 3 Viaduct Demo (demolition / wrecking ball)
//   victory -> stage 5 Faultline Finale (ore-cart haul, dual span)
// Every shot shows the priced build toolbar and construction in progress:
// a dashed aim preview line (world -55,410 -> 30,455 = screen ~385-470, ~286-340).
import { setMode, addScore, setHeat } from '../core/state.js';
import { stepWorld } from '../systems/physics.js';
import { evaluateGoals } from '../systems/goals.js';
import { spawnDust, spawnSparks, spawnSplinters, spawnRing } from '../render/fx.js';

// Break the whole centre panel (all members whose midpoint is near the
// impact point), sag the deck into the gap, and heat-stress the
// neighbours so the collapse reads at a glance. Returns the snap point.
function stageCollapse(world, x, y) {
  let px = x, py = y;
  // Find the member nearest the impact to anchor the snap point.
  let best = null, bestD = 1e9;
  for (const m of world.members) {
    if (m.broken) continue;
    const a = world.nodes.get(m.a), b = world.nodes.get(m.b);
    if (!a || !b) continue;
    const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
    const d = Math.hypot(cx - x, cy - y);
    if (d < bestD) { bestD = d; best = m; }
  }
  if (best) {
    const a = world.nodes.get(best.a), b = world.nodes.get(best.b);
    px = (a.x + b.x) / 2; py = (a.y + b.y) / 2;
  }
  // Break every member in the centre panel (midpoint within 45px of the snap).
  for (const m of world.members) {
    if (m.broken) continue;
    const a = world.nodes.get(m.a), b = world.nodes.get(m.b);
    if (!a || !b) continue;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    if (Math.hypot(mx - px, my - py) < 45) {
      m.broken = true;
      world.brokenCount += 1;
    }
  }
  // Sag the deck into the gap so the collapse is unmistakable (skip anchors).
  for (const n of world.nodes.values()) {
    if (n.pinned || n.broken) continue;
    const d = Math.hypot(n.x - px, n.y - py);
    if (d < 90) {
      const sag = 30 * (1 - d / 90);
      n.y += sag; n.py += sag;
    }
  }
  // Neighbours glow crimson under the load.
  for (const m of world.members) {
    if (m.broken) continue;
    const a = world.nodes.get(m.a), b = world.nodes.get(m.b);
    if (!a || !b) continue;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    if (Math.hypot(mx - px, my - py) < 150) m.stress = Math.max(m.stress || 0, 0.88);
  }
  return { x: px, y: py };
}

// Construction in progress: a beam being placed (dashed aim preview) plus
// the selected priced part in the toolbar.
function stageBuildShot(game, state, stageIndex, partId) {
  game.loadStage(stageIndex);
  state.selectedPart = partId || 'timber';
  state.selectedTool = 'part';
  state.selectedSpawn = null;
  game.world.aim = { active: true, x0: -55, y0: 410, x1: 30, y1: 455 };
  state.paused = true;
}

export function setupShotMode(game, els, state, showTitleScreen, refreshUi) {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (shot === 'cover') {
    game.loadStage(0);
    // M6 tremor: real seismic load so members carry visible stress.
    game.quake(6, 6);
    game.world.tremor.phase = 1.2;
    const cart = game.spawnPayload('cart', -120, 530);
    cart.px = cart.x - 3.5;
    // Boulder dropped from high so it slams the center span mid-flight.
    const boulder = game.spawnPayload('boulder', 200, 60);
    boulder.px = boulder.x - 1;
    game.spawnPayload('barrel', 60, 300);
    setMode(state, 'sim');
    // Consistent staged state: score and heat match the crisis.
    addScore(state, 350);
    setHeat(state, 68);
    game.world.deliveredCount = 1;
    // Step the sim under the tremor: boulder slams the span, stress builds.
    for (let i = 0; i < 150; i++) stepWorld(game.world, 1 / 60, game.input, { onImpact: () => {} });
    // Force the mid-collapse visual at the impact point (deterministic).
    const snap = stageCollapse(game.world, 200, 530);
    spawnDust(game.world.fx, snap.x, snap.y, 18);
    spawnSplinters(game.world.fx, snap.x, snap.y, 14);
    spawnSparks(game.world.fx, snap.x, snap.y, 16, '#ffd23e');
    spawnRing(game.world.fx, snap.x, snap.y, '#e63946');
    // Goals from the staged counters: delivered + budget, one member snapped.
    evaluateGoals(0, game.world, game.world.goals);
    // Event banner lives in the top header now, never as canvas text.
    state.eventBanner = 'M6 TREMOR! TRUSS SNAP! +$350';
    state.selectedPart = 'timber';
    state.selectedTool = 'part';
    game.world.aim = { active: true, x0: -55, y0: 410, x1: 30, y1: 455 };
    state.paused = true;
    refreshUi();
    return 'cover';
  }
  if (shot === 'title') {
    // Stage 2: Quarry Catapult — counterweight launch, boulder on the arm.
    stageBuildShot(game, state, 2, 'timber');
    game.spawnPayload('boulder', -170, 420);
    game.spawnPayload('barrel', -40, 540);
    refreshUi();
    return 'title';
  }
  if (shot === 'draft') {
    // Stage 3: Viaduct Demo — demolition charges, wrecking ball tower.
    stageBuildShot(game, state, 3, 'steel');
    game.spawnPayload('ball', 150, 380);
    game.spawnPayload('barrel', -100, 560);
    refreshUi();
    return 'draft';
  }
  if (shot === 'victory') {
    // Stage 5: Faultline Finale — ore-cart haul across the dual span.
    stageBuildShot(game, state, 5, 'truss');
    const cart = game.spawnPayload('cart', -300, 500);
    cart.px = cart.x - 3.5;
    game.spawnPayload('boulder', 700, 480);
    refreshUi();
    return 'victory';
  }
  showTitleScreen();
  return 'title';
}
