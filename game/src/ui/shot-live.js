// The three LIVE gameplay screenshot shots (V3): catapult / quake / demo.
// Each stages a real mid-action moment, pauses, and leaves the HUD consistent.
import { setMode, addScore, setHeat } from '../core/state.js';
import { stepWorld } from '../systems/physics.js';
import { evaluateGoals } from '../systems/goals.js';
import { maxStress } from '../systems/stress.js';
import { spawnCallout, spawnDust, spawnSparks, spawnRing, spawnSmokeTrail, spawnThrust } from '../render/fx.js';
import { stageCollapse, peakKn, breakCallouts, stageFx, seedLoadHistory } from './shot-stage.js';
import { centerOn } from '../core/camera.js';
import { findNodeNear, addMember } from '../systems/constraints.js';
import { createCharge } from '../entities/charge.js';

function finish(game, state, refreshUi, stageIndex) {
  game.world.peakStress = maxStress(game.world.members, game.world.pistons);
  seedLoadHistory(game.world);
  game.world.spent = state.spent;
  evaluateGoals(stageIndex, game.world, game.world.goals);
  state.paused = true;
  refreshUi();
}

// 2-catapult.jpg — Alpine Granite Quarry Catapult mid-launch, boulder
// mid-flight on a high arc toward the hopper, aim guide 5.0m at -30 deg,
// dotted trajectory + thruster/smoke trails, PREDICTED: MAKES IT.
export function shotCatapult(game, state, refreshUi) {
  game.loadStage(2);
  state.stageNo = 6;
  // Camera right so the hopper + PREDICTED pill land left of the card.
  centerOn(game.world.cam, 360, 480);
  game.world.aim = { active: true, x0: -60, y0: 460, x1: 44, y1: 400 };
  game.spawnPayload('cart', -180, 560);
  // Rocket buggy staged at the launcher with a thruster trail — spawned
  // BEFORE the boulder so the boulder stays the last payload and the
  // flight trail + PREDICTED pill draw from it.
  game.spawnPayload('thrust', -240, 540);
  spawnThrust(game.world.fx, -260, 545, 8);
  const b = game.spawnPayload('boulder', 240, 332);
  b.x0 = -60; b.y0 = 460; b.minY = 332;
  b.vx = 600; b.vy = 100;
  b.px = b.x - b.vx / 480; b.py = b.y - b.vy / 480;
  spawnSmokeTrail(game.world.fx, 200, 340, 8);
  // Hydraulic piston on the catapult arm, loaded so its THRUST arrow reads.
  const pa = findNodeNear(game.world.nodes, -170, 480, 20);
  const pb = findNodeNear(game.world.nodes, -60, 460, 20);
  if (pa && pb) {
    const pis = addMember(game.world, 'piston', pa, pb);
    if (pis) pis.stress = 0.72;
  }
  setMode(state, 'sim');
  addScore(state, 420);
  setHeat(state, 42);
  state.spent = 380;
  state.showFailureReport = false;
  game.world.deliveredCount = 1;
  for (const m of game.world.members) {
    const a = game.world.nodes.get(m.a), bb = game.world.nodes.get(m.b);
    if (!a || !bb) continue;
    const mx = (a.x + bb.x) / 2, my = (a.y + bb.y) / 2;
    if (mx > -230 && mx < -50 && my > 440 && my < 590) m.stress = Math.max(m.stress || 0, 0.62);
  }
  game.world.bestRange = 580;
  game.world.boulderDelivered = false;
  finish(game, state, refreshUi, 2);
  return 'catapult';
}

// 3-quake.jpg — Cool Dusk Basalt Spire M6 quake mid-collapse, tower kinking,
// shockwave rings, sparks and splinters, kN labels, winch tension + surge
// warning, live Force Probe graph, 0.25x. No sim steps: stepping under the
// tremor collapses the tower into a pancake; the kink is staged.
export function shotQuake(game, state, refreshUi) {
  game.loadStage(1);
  state.stageNo = 11;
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
  game.world.winchTension = 62;
  game.world.surge = true;
  game.world.layeredGoal = '3 crossings · 0 snaps';
  const snap = stageCollapse(game.world, 0, 380);
  stageFx(game.world, snap.x, snap.y);
  breakCallouts(game.world, snap.x, snap.y);
  spawnRing(game.world.fx, 0, 560, '#f0a830');
  spawnSmokeTrail(game.world.fx, snap.x, snap.y, 12);
  game.world.maxHeight = 300;
  game.world.tremorSurvived = true;
  state.slowMo = true;
  state.fixHint = 'RIG HINT: Tension cable on Span B';
  finish(game, state, refreshUi, 1);
  return 'quake';
}

// 4-demo.jpg — Floodlit Night Foundry Viaduct Demolition: charge blown,
// wrecking ball mid-breach, middle spans collapsing, debris and dust, kN
// labels, 0.25x slow-mo. One small-radius charge and 10 steps so the deck
// stays readable as a viaduct with a breached middle.
export function shotDemo(game, state, refreshUi) {
  game.loadStage(3);
  state.stageNo = 16;
  const n = findNodeNear(game.world.nodes, 75, 460, 20);
  if (n) {
    const c = createCharge(n.id, n.x, n.y);
    c.radius = 80;
    game.world.charges.push(c);
  }
  game.detonate();
  const ball = game.spawnPayload('ball', 200, 420);
  ball.px = ball.x - 0.83; ball.py = ball.y - 0.1;
  game.spawnPayload('rig', 380, 560);
  setMode(state, 'sim');
  addScore(state, 780);
  setHeat(state, 58);
  state.spent = 640;
  state.showFailureReport = true;
  game.world.deliveredCount = 2;
  for (let i = 0; i < 10; i++) stepWorld(game.world, 1 / 60, game.input, { onImpact: () => {} });
  const snap = stageCollapse(game.world, 75, 460);
  stageFx(game.world, snap.x, snap.y);
  breakCallouts(game.world, snap.x, snap.y);
  spawnDust(game.world.fx, snap.x, 560, 16);
  spawnSparks(game.world.fx, snap.x, snap.y, 12, '#e63946');
  spawnSmokeTrail(game.world.fx, snap.x, snap.y, 16);
  // Exact staged failure figures for the WHAT HAPPENED report card.
  if (game.world.lastBreak) {
    game.world.lastBreak.kn = 78;
    game.world.lastBreak.limit = 45;
    game.world.lastBreak.label = 'WOOD BEAM #2';
  }
  game.world.demoExact = { j2kn: 26.6, j2limit: 24.0 };
  game.world.snapCount = 21;
  game.world.layeredGoal = 'Bridge falls behind you (5 snaps)';
  spawnCallout(game.world.fx, snap.x + 140, snap.y - 70, 'BOOM', '#e63946');
  game.world.collapsePct = 80;
  game.world.chargesUsed = 1;
  state.slowMo = true;
  state.fixHint = 'SALVAGE TIP: WOOD BEAM #2 78 kN (holds 45)';
  finish(game, state, refreshUi, 3);
  return 'demo';
}
