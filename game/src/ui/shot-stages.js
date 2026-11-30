// Live gameplay screenshot stages (?shot=catapult|quake|demo).
// Each stages a real sim state — no menus, no readme sheets, no full-screen
// modals — then pauses so the frame stays clean for capture.
import { setMode, addScore, setHeat } from '../core/state.js';
import { stepWorld } from '../systems/physics.js';
import { evaluateGoals } from '../systems/goals.js';
import { memberKn, memberLimitKn, memberLabel } from '../systems/stress.js';
import { spawnCallout, spawnDust, spawnSparks, spawnRing } from '../render/fx.js';
import { stageCollapse } from './shot-modes.js';
import { showDefeat, fixHintFor } from './victory-modal.js';
import { hideModal } from './title-screen.js';

function failedSummary(world) {
  const failed = (world.members || []).find((m) => m.broken) || null;
  if (!failed) return null;
  if ((failed.stress || 0) < 0.9) failed.stress = 1.0;
  return {
    part: failed.part,
    label: memberLabel(failed),
    kn: memberKn(failed).toFixed(0),
    limit: memberLimitKn(failed).toFixed(0),
  };
}

export function setupShotStage(game, els, state, shot, showTitleScreen, refreshUi) {
  if (shot === 'catapult') {
    game.loadStage(2);
    // Boulder mid-flight off the launcher, with a dashed trajectory arc
    // and aim guide pointing at the hopper 550 px downrange. Verlet
    // velocity is px-per-substep, so the offset stays small (0.6) or the
    // boulder flies off-frame in a few steps.
    const boulder = game.spawnPayload('boulder', 320, 280);
    boulder.px = boulder.x - 0.6;
    game.world.route = [
      { x: -170, y: 460 }, { x: 100, y: 280 }, { x: 350, y: 380 }, { x: 560, y: 560 },
    ];
    game.world.aim = { active: true, x0: -170, y0: 460, x1: 560, y1: 560 };
    state.slowMo = true;
    setMode(state, 'sim');
    for (let i = 0; i < 25; i++) stepWorld(game.world, 1 / 60, game.input, { onImpact: () => {} });
    spawnCallout(game.world.fx, 200, 380, 'BOULDER AWAY! 550 px TARGET', '#f0a830');
    state.paused = true;
    refreshUi();
    return 'catapult';
  }
  if (shot === 'quake') {
    game.loadStage(1);
    // Seeded stage + drafted relic on the HUD, M6 tremor shaking the spire.
    state.relics = ['truss-song'];
    game.quake(6, 6);
    game.world.tremor.phase = 1.2;
    setMode(state, 'sim');
    for (let i = 0; i < 150; i++) stepWorld(game.world, 1 / 60, game.input, { onImpact: () => {} });
    // The tremor load has settled by the pause, so pin the top stressed
    // members at visible loads for the per-beam readout.
    const ranked = [...game.world.members].filter((m) => !m.broken)
      .sort((a, b) => (b.stress || 0) - (a.stress || 0));
    [0.88, 0.81, 0.72, 0.61].forEach((s, i) => {
      if (ranked[i]) ranked[i].stress = Math.max(ranked[i].stress || 0, s);
    });
    setHeat(state, 74);
    evaluateGoals(1, game.world, game.world.goals);
    spawnCallout(game.world.fx, 0, 300, 'M6 TREMOR! HOLD THE SPIRE', '#e63946');
    state.paused = true;
    refreshUi();
    return 'quake';
  }
  // demo: Viaduct TNT demolition mid-blast + corner FAILURE REPORT card.
  game.loadStage(3);
  setMode(state, 'sim');
  for (let i = 0; i < 60; i++) stepWorld(game.world, 1 / 60, game.input, { onImpact: () => {} });
  const snap = stageCollapse(game.world, 0, 460);
  spawnDust(game.world.fx, snap.x, snap.y, 12);
  spawnSparks(game.world.fx, snap.x, snap.y, 20, '#e63946');
  spawnRing(game.world.fx, snap.x, snap.y, '#f0a830');
  addScore(state, 220);
  evaluateGoals(3, game.world, game.world.goals);
  spawnCallout(game.world.fx, 0, 330, 'DEMO BLAST! VIADUCT DOWN +$220', '#f0a830');
  state.paused = true;
  refreshUi();
  const failed = failedSummary(game.world);
  showDefeat(els, {
    reason: 'The condemned viaduct came down under the blast.',
    broken: game.world.brokenCount,
    peakStress: (game.world.peakStress || 0.98).toFixed(2),
    failed,
    fix: fixHintFor(failed),
  }, {
    onAct: (act) => {
      hideModal(els);
      if (act === 'retry') { game.loadStage(3); refreshUi(); }
      else showTitleScreen();
    },
  });
  return 'demo';
}
