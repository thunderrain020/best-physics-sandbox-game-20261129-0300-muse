// Deterministic screenshot modes (?shot=cover|title|draft|victory).
import { setMode } from '../core/state.js';
import { createDraft } from '../systems/draft.js';
import { showDraft } from './draft-modal.js';
import { showVictory } from './victory-modal.js';
import { hideModal } from './title-screen.js';
import { stepWorld } from '../systems/physics.js';
import { spawnCallout } from '../render/fx.js';

export function setupShotMode(game, els, state, showTitleScreen, refreshUi) {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (shot === 'cover') {
    game.loadStage(0);
    const cart = game.spawnPayload('cart', -120, 530);
    cart.px = cart.x - 3.5;
    const boulder = game.spawnPayload('boulder', 200, 180);
    boulder.px = boulder.x - 1;
    game.spawnPayload('barrel', 60, 300);
    setMode(state, 'sim');
    for (let i = 0; i < 90; i++) stepWorld(game.world, 1 / 60, game.input, { onImpact: () => {} });
    spawnCallout(game.world.fx, 200, 400, 'SPAN HOLDING! +$350', '#f0a830');
    state.paused = true;
    refreshUi();
    return 'cover';
  }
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
    showVictory(els, {
      grade: 'S', feats: 4, bestRun: Math.max(state.bestRun, state.score),
      budgetSaved: 220, peakStress: '0.72', zeroSnap: 2, delivered: 3,
      stageBars: 'S1 ★★★ · S2 ★★☆ · S3 ★★★ · S4 ★★☆ · S5 ★☆☆ · S6 ★★★',
      eventsCleared: 2, perks: 'Ironworks Guild 2pc · Seismic Rig 3pc',
    }, { onAct: () => { hideModal(els); } });
    return 'victory';
  }
  showTitleScreen();
  return 'title';
}
