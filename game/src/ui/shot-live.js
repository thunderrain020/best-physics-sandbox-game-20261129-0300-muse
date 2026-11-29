// The three LIVE gameplay screenshot shots (V3): catapult / quake / demo.
// Each stages a real mid-action moment, pauses, and leaves the HUD consistent.
import { setMode, addScore, setHeat } from '../core/state.js';
import { stepWorld } from '../systems/physics.js';
import { evaluateGoals } from '../systems/goals.js';
import { maxStress } from '../systems/stress.js';
import { spawnDust, spawnSparks, spawnRing } from '../render/fx.js';
import { stageCollapse, peakKn, breakCallouts, stageFx, seedLoadHistory } from './shot-stage.js';
import { centerOn } from '../core/camera.js';
import { findNodeNear } from '../systems/constraints.js';
import { createCharge } from '../entities/charge.js';

function finish(game, state, refreshUi, stageIndex) {
  game.world.peakStress = maxStress(game.world.members, game.world.pistons);
  seedLoadHistory(game.world);
  game.world.spent = state.spent;
  evaluateGoals(stageIndex, game.world, game.world.goals);
  state.paused = true;
  refreshUi();
}

// 2-catapult.jpg — Stage 2 Quarry Catapult: boulder mid-flight on a high arc
// toward the hopper, aim guide reading 5.0m at -30 deg, flight metrics live.
// The boulder is placed at its mid-flight point (not simulated there) so it
// cannot be flung off-screen by the catapult arm's collision.
export function shotCatapult(game, state, refreshUi) {
  game.loadStage(2);
  // Aim guide: 5.0 m (120 px) at -30 deg from the arm tip.
  game.world.aim = { active: true, x0: -60, y0: 460, x1: 44, y1: 400 };
  game.spawnPayload('cart', -180, 560);
  // Boulder mid-arc: launched from the arm tip (-60, 460), now at (240, 332).
  const b = game.spawnPayload('boulder', 240, 332);
  b.x0 = -60; b.y0 = 460; b.minY = 332;
  b.vx = 600; b.vy = 100;
  b.px = b.x - b.vx / 480; b.py = b.y - b.vy / 480;
  setMode(state, 'sim');
  addScore(state, 420);
  setHeat(state, 42);
  state.spent = 380;
  state.showFailureReport = false;
  game.world.deliveredCount = 1;
  // Load the catapult arm so its kN badges read (no sim steps: the boulder
  // is staged, and stepping would fling it off-screen).
  for (const m of game.world.members) {
    const a = game.world.nodes.get(m.a), bb = game.world.nodes.get(m.b);
    if (!a || !bb) continue;
    const mx = (a.x + bb.x) / 2, my = (a.y + bb.y) / 2;
    if (mx > -230 && mx < -50 && my > 440 && my < 590) m.stress = Math.max(m.stress || 0, 0.62);
  }
  // Range past the 550 px goal; flight metrics live in the bottom-left pill.
  game.world.bestRange = 580;
  game.world.boulderDelivered = false;
  finish(game, state, refreshUi, 2);
  return 'catapult';
}

// 3-quake.jpg — Stage 1 Seismic Spire: M6 quake mid-collapse, tower kinking,
// shockwave rings, sparks and splinters, kN labels, CRACK! callouts, 0.25x.
// No sim steps: stepping under the tremor collapses the tower into a pancake;
// the kink is staged so the spire stays tall and readable.
export function shotQuake(game, state, refreshUi) {
  game.loadStage(1);
  centerOn(game.world.cam, 0, 460);
  game.quake(6, 6);
  game.world.tremor.phase = 0.8;
  game.spawnPayload('crate', -60, 500);
  setMode(state, 'sim');
  addScore(state, 610);
  setHeat(state, 74);
  state.spent = 520;
  state.showFailureReport = false;
  game.world.deliveredCount = 1;
  const snap = stageCollapse(game.world, 0, 380);
  stageFx(game.world, snap.x, snap.y);
  breakCallouts(game.world, snap.x, snap.y);
  // No floating banner: the quake reads as the HUD M6 pill + border pulse,
  // the single CRACK! kN callout marks the kink (V5 declutter).
  spawnRing(game.world.fx, 0, 560, '#f0a830');
  // Tower still above the beacon line, tremor survived, members snapped.
  game.world.maxHeight = 300;
  game.world.tremorSurvived = true;
  state.slowMo = true;
  const pk = peakKn(game.world);
  state.fixHint = pk ? `FIX: ADD A CABLE STAY — ${pk.kn.toFixed(1)} kN` : 'FIX: ADD A CABLE STAY';
  finish(game, state, refreshUi, 1);
  return 'quake';
}

// 4-demo.jpg — Stage 3 Viaduct Demo: charge blown, wrecking ball mid-breach,
// middle spans collapsing, debris and dust, kN labels, 0.25x slow-mo.
// One small-radius charge (a full 170 px blast blew the whole viaduct apart)
// and 10 steps so the deck stays readable as a viaduct with a breached middle.
export function shotDemo(game, state, refreshUi) {
  game.loadStage(3);
  // One charge on a middle deck node, small blast radius, then detonate.
  const n = findNodeNear(game.world.nodes, 75, 460, 20);
  if (n) {
    const c = createCharge(n.id, n.x, n.y);
    c.radius = 80;
    game.world.charges.push(c);
  }
  game.detonate();
  // Wrecking ball swinging in toward the breach.
  const ball = game.spawnPayload('ball', 200, 420);
  ball.px = ball.x - 0.83; ball.py = ball.y - 0.1;
  // Parked wrecking rig (drill vehicle) at the breach edge — the demo
  // crew's machine, so the shot reads as a demolition site, not a bare span.
  game.spawnPayload('rig', 380, 560);
  setMode(state, 'sim');
  addScore(state, 780);
  setHeat(state, 58);
  state.spent = 640;
  // Demo shows the compact WHAT BROKE / graded-contract report card in the
  // top-right corner, over the live breach — the failure + fix loop in-frame.
  state.showFailureReport = true;
  game.world.deliveredCount = 2;
  // 10 steps: ball reaches the deck, debris starts into the breach.
  for (let i = 0; i < 10; i++) stepWorld(game.world, 1 / 60, game.input, { onImpact: () => {} });
  const snap = stageCollapse(game.world, 75, 460);
  stageFx(game.world, snap.x, snap.y);
  breakCallouts(game.world, snap.x, snap.y);
  // No floating banner: the breach reads as the WHAT BROKE card + Crash Cam
  // inset + the single CRACK! kN callout (V5 declutter).
  spawnDust(game.world.fx, snap.x, 560, 16);
  spawnSparks(game.world.fx, snap.x, snap.y, 12, '#e63946');
  // 80% collapsed (just short of the 85% goal), 1 charge used.
  game.world.collapsePct = 80;
  game.world.chargesUsed = 1;
  state.slowMo = true;
  const pk = peakKn(game.world);
  state.fixHint = pk ? `FIX: ADD A TRUSS BRACE — ${pk.kn.toFixed(1)} kN` : 'FIX: ADD A TRUSS BRACE';
  finish(game, state, refreshUi, 3);
  return 'demo';
}
