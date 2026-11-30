// Compact corner playback & inspection pill (DOM): 0.25x slow-mo, rewind,
// step, replay, and a Stress/Force view toggle. One slim bar, bottom-right,
// above the toolbar — never over the live scene.
import { setMode, toggleSlowMo } from '../core/state.js';
import { stepWorld } from '../systems/physics.js';

// Wire the pill to the game: rewind = reset to build state, step = one
// 1/60 s step while paused, replay = reset + simulate from the start.
export function wirePlayback(game, state, els, refreshUi, showToast) {
  renderPlayback(state, els, {
    toggleSlowMo: () => { toggleSlowMo(state); refreshUi(); showToast(els, state.slowMo ? 'Slow motion 0.25x' : 'Full speed'); },
    rewind: () => { game.resetSim(); refreshUi(); showToast(els, 'Rewound to build state'); },
    step: () => { state.paused = true; stepWorld(game.world, 1 / 60, game.input, { onImpact: () => {} }); refreshUi(); },
    replay: () => { game.resetSim(); setMode(state, 'sim'); refreshUi(); showToast(els, 'Replaying run'); },
    toggleStress: () => { state.showStress = !state.showStress; refreshUi(); showToast(els, state.showStress ? 'Stress view ON' : 'Stress view OFF'); },
  });
}

export function renderPlayback(state, els, callbacks) {
  let bar = document.getElementById('playback');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'playback';
    bar.className = 'playback';
    bar.setAttribute('aria-hidden', 'true');
    document.getElementById('app').appendChild(bar);
  }
  const mk = (label, key, active, cb) => {
    const b = document.createElement('button');
    b.className = 'tool' + (active ? ' active' : '');
    b.innerHTML = (key ? `<span class="key">${key}</span>` : '') + label;
    b.addEventListener('click', () => { cb(); });
    bar.appendChild(b);
    return b;
  };
  bar.innerHTML = '';
  mk('0.25x', 'F', state.slowMo, () => callbacks.toggleSlowMo());
  mk('Rewind', '', false, () => callbacks.rewind());
  mk('Step', '', false, () => callbacks.step());
  mk('Replay', '', false, () => callbacks.replay());
  mk('Stress', '', state.showStress, () => callbacks.toggleStress());
}
