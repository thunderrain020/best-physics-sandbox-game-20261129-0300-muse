// Keyboard shortcuts: sim/build toggles, quake/blast, undo/redo, transport,
// stress + slow-mo + pause + mute, part hotkeys, title screen.
import { unlockAudio, setMuted, isMuted } from '../core/audio.js';
import { togglePause, toggleSlowMo } from '../core/state.js';
import { PART_HOTKEYS } from '../data/parts.js';
import { showToast } from './hud.js';
import { undoGame, redoGame, rewindGame, stepGame } from '../core/transport.js';

export function wireKeyboard(game, els, refreshUi, showTitleScreen, toggleSim) {
  const { state, input } = game;
  input.onKey = (k) => {
    unlockAudio();
    if (k === ' ') { toggleSim(); }
    else if (k === 'r') { game.resetSim(); refreshUi(); }
    else if (k === 't') { game.quake(6, 6); showToast(els, 'Magnitude-6 tremor!'); }
    else if (k === 'e') { const n = game.detonate(); showToast(els, n > 0 ? `Detonated ${n} charge(s)` : 'No armed charges'); }
    else if (k === 'z') { undoGame(game); refreshUi(); }
    else if (k === 'y') { redoGame(game); refreshUi(); }
    else if (k === 'u') { rewindGame(game); refreshUi(); showToast(els, 'Rewound to build state'); }
    else if (k === 'i') { stepGame(game); refreshUi(); }
    else if (k === 'v') { toggleSlowMo(state); refreshUi(); showToast(els, state.slowMo ? 'Slow motion ON (0.25x)' : 'Slow motion OFF'); }
    else if (k === 'x') { state.showStress = !state.showStress; game.world.showStress = state.showStress; refreshUi(); showToast(els, state.showStress ? 'Stress labels ON' : 'Stress labels OFF'); }
    else if (k === 'p') { togglePause(state); }
    else if (k === 'b' && state.showFailureReport) { game.loadStage(state.stageIndex); state.showFailureReport = false; refreshUi(); showToast(els, 'Improving build — ghost badge marks the failed beam'); }
    else if (k === 'c') { state.showContract = !state.showContract; refreshUi(); }
    else if (k === 'm') { setMuted(!isMuted()); showToast(els, isMuted() ? 'Muted' : 'Sound on'); }
    else if (k === 'Escape') { showTitleScreen(); }
    else if (PART_HOTKEYS[k]) {
      const id = PART_HOTKEYS[k];
      state.selectedPart = id; state.selectedTool = 'part'; state.selectedSpawn = null; refreshUi();
    }
  };
}
