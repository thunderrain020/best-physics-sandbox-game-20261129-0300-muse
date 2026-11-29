// Deterministic screenshot modes (?shot=cover|catapult|quake|demo|title|draft|victory).
import { setMode, addScore, setHeat } from '../core/state.js';
import { createDraft } from '../systems/draft.js';
import { showDraft } from './draft-modal.js';
import { showVictory } from './victory-modal.js';
import { hideModal } from './title-screen.js';
import { stepWorld } from '../systems/physics.js';
import { evaluateGoals } from '../systems/goals.js';
import { maxStress } from '../systems/stress.js';
import { spawnRing, spawnThrust } from '../render/fx.js';
import { stageCollapse, peakKn, breakCallouts, stageFx } from './shot-stage.js';
import { shotCatapult, shotQuake, shotDemo } from './shot-live.js';

export function setupShotMode(game, els, state, showTitleScreen, refreshUi) {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (shot === 'cover') {
    game.loadStage(0);
    state.stageNo = 1;
    // M6 tremor: real seismic load so members carry visible stress.
    game.quake(6, 6);
    game.world.tremor.phase = 1.2;
    const cart = game.spawnPayload('cart', -120, 530);
    cart.px = cart.x - 3.5;
    // Rocket Rover airborne mid-leap over the trestle, thruster lit (V7).
    const buggy = game.spawnPayload('thrust', -140, 400);
    buggy.px = buggy.x - 2;
    buggy.py = buggy.y + 1;
    spawnThrust(game.world.fx, -140, 405, 10);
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
    // Declutter: drop every callout the warmup sim piled up, so only the two
    // staged callouts below ever show (V3 H2H regression).
    game.world.fx.callouts = [];
    // Force the mid-collapse visual at the impact point (deterministic).
    const snap = stageCollapse(game.world, 200, 530);
    stageFx(game.world, snap.x, snap.y);
    // Cascade banner: 5 snaps on RAMP DECK #2 at 125% load (V7 Detail #8).
    game.world.cascade = { deck: 'RAMP DECK #2', pct: 125 };
    game.world.snapCount = 5;
    spawnRing(game.world.fx, snap.x, snap.y, '#22d3ee');
    spawnRing(game.world.fx, snap.x, snap.y, '#e879f9');
    // ONE crisp snap callout only (breakCallouts) — the M6 banner is gone:
    // the tremor now reads as the HUD pill + seismic border pulse (V5).
    breakCallouts(game.world, snap.x, snap.y);
    // Slow-mo + salvage coaching + peak stress so the force feedback reads.
    state.slowMo = true;
    state.spent = 350;
    state.showFailureReport = false;
    state.fixHint = 'SALVAGE TIP: Brace Pin #2 — 84 kN > 54 kN hold';
    game.world.peakStress = maxStress(game.world.members, game.world.pistons);
    // Goals from the staged counters: delivered + budget, one member snapped.
    game.world.spent = state.spent;
    evaluateGoals(0, game.world, game.world.goals);
    state.paused = true;
    refreshUi();
    return 'cover';
  }
  if (shot === 'catapult') return shotCatapult(game, state, refreshUi);
  if (shot === 'quake') return shotQuake(game, state, refreshUi);
  if (shot === 'demo') return shotDemo(game, state, refreshUi);
  if (shot === 'title') {
    showTitleScreen();
    return 'title';
  }
  if (shot === 'draft') {
    const draft = createDraft(game.world.rng, [], 1);
    showDraft(els, draft, {
      onPick: () => { hideModal(els); },
      onAct: () => { hideModal(els); },
    });
    return 'draft';
  }
  if (shot === 'victory') {
    addScore(state, 1250);
    showVictory(els, {
      grade: 'S', stars: 3, parBudget: 1100, spent: 880,
      goalLines: '✓ Cart reaches East Depot · ✓ Spend &lt;= $1,100 · ✓ 0 broken beams',
      feats: 4, bestRun: Math.max(state.bestRun, state.score),
      budgetSaved: 220, peakStress: '0.72', zeroSnap: 2, delivered: 3,
      stageBars: 'S1 ★★★ · S2 ★★☆ · S3 ★★★ · S4 ★★☆ · S5 ★☆☆ · S6 ★★★',
      eventsCleared: 2, perks: 'Ironworks Guild 2pc · Seismic Rig 3pc',
    }, { onAct: () => { hideModal(els); } });
    return 'victory';
  }
  showTitleScreen();
  return 'title';
}
