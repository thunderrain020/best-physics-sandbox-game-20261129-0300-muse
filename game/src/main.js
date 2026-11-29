// Bootstrap: wires canvas, input, toolbar, modals, ?shot= modes, and the loop.
import { createGame } from './core/engine.js';
import { startLoop } from './core/loop.js';
import { unlockAudio, play, setMuted, isMuted } from './core/audio.js';
import { renderScene } from './render/scene.js';
import { renderHud, showToast } from './ui/hud.js';
import { renderContractCard } from './ui/contract-card.js';
import { renderToolbar } from './ui/toolbar.js';
import { showTitle, hideModal } from './ui/title-screen.js';
import { showDraft } from './ui/draft-modal.js';
import { showCodex } from './ui/codex-modal.js';
import { showFeats } from './ui/feats-modal.js';
import { showDefeat } from './ui/victory-modal.js';
import { createDraft, pickDraft, rerollDraft } from './systems/draft.js';
import { setMode, togglePause, toggleSlowMo } from './core/state.js';
import { addScore } from './core/state.js';
import { PART_HOTKEYS, partDef } from './data/parts.js';
import { wireBuildInteraction } from './ui/build-interaction.js';
import { setupShotMode } from './ui/shot-modes.js';

const canvas = document.getElementById('game');
const els = {};
for (const id of ['hud', 'contract', 'toolbar', 'modal', 'toast']) els[id] = document.getElementById(id);

const game = createGame(canvas, els);
const { state, input } = game;

function refreshUi() {
  renderHud(state, game.world, els);
  renderContractCard(game, els, refreshUi);
  renderToolbar(state, game.world, els, {
    selectPart: (id) => { state.selectedPart = id; state.selectedTool = 'part'; state.selectedSpawn = null; refreshUi(); play('click'); },
    selectSpawn: (id) => { state.selectedSpawn = id; state.selectedTool = 'spawn'; state.selectedPart = null; refreshUi(); play('click'); },
    toggleSim: () => toggleSim(),
    resetSim: () => { game.resetSim(); refreshUi(); showToast(els, 'Reset to build state'); },
    quake: () => { game.quake(6, 6); showToast(els, 'Magnitude-6 tremor!'); },
    detonate: () => { const n = game.detonate(); showToast(els, n > 0 ? `Detonated ${n} charge(s)` : 'No armed charges'); },
    toggleSlowMo: () => { toggleSlowMo(state); refreshUi(); showToast(els, state.slowMo ? 'Slow motion ON (0.25x)' : 'Slow motion OFF'); },
    toggleStress: () => { state.showStress = !state.showStress; game.world.showStress = state.showStress; refreshUi(); showToast(els, state.showStress ? 'Stress labels ON' : 'Stress labels OFF'); },
    undo: () => { game.undo(); refreshUi(); },
  });
}

function toggleSim() {
  if (state.mode === 'build') { setMode(state, 'sim'); play('click'); }
  else if (state.mode === 'sim') { setMode(state, 'build'); play('click'); }
  refreshUi();
}

wireBuildInteraction(game, canvas, els, refreshUi, showToast);

// Keyboard.
input.onKey = (k) => {
  unlockAudio();
  if (k === ' ') { toggleSim(); }
  else if (k === 'r') { game.resetSim(); refreshUi(); }
  else if (k === 't') { game.quake(6, 6); showToast(els, 'Magnitude-6 tremor!'); }
  else if (k === 'e') { const n = game.detonate(); showToast(els, n > 0 ? `Detonated ${n} charge(s)` : 'No armed charges'); }
  else if (k === 'z') { game.undo(); refreshUi(); }
  else if (k === 'v') { toggleSlowMo(state); refreshUi(); showToast(els, state.slowMo ? 'Slow motion ON (0.25x)' : 'Slow motion OFF'); }
  else if (k === 'x') { state.showStress = !state.showStress; game.world.showStress = state.showStress; refreshUi(); showToast(els, state.showStress ? 'Stress labels ON' : 'Stress labels OFF'); }
  else if (k === 'p') { togglePause(state); }
  else if (k === 'm') { setMuted(!isMuted()); showToast(els, isMuted() ? 'Muted' : 'Sound on'); }
  else if (k === 'Escape') { showTitleScreen(); }
  else if (PART_HOTKEYS[k]) {
    const id = PART_HOTKEYS[k];
    state.selectedPart = id; state.selectedTool = 'part'; state.selectedSpawn = null; refreshUi();
  }
};

function showTitleScreen() {
  showTitle(els, state, {
    onAct: (act) => {
      if (act === 'continue') { hideModal(els); }
      else if (act === 'new') { game.loadStage(0); hideModal(els); refreshUi(); }
      else if (act === 'endless') { game.loadStage(6); hideModal(els); refreshUi(); }
      else if (act === 'codex') { showCodex(els, { onAct: () => showTitleScreen() }); }
      else if (act === 'feats') { showFeats(els, state.feats, { onAct: () => showTitleScreen() }); }
      else if (act === 'howto') { showToast(els, 'Drag between nodes to build. Space = simulate. A/D = wheels. W/S = pistons.'); }
    },
    onDifficulty: (d) => { state.difficulty = d; showTitleScreen(); },
  });
}

game.onStageClear = (grade) => {
  const draft = createDraft(game.world.rng, state.relics, 1);
  showDraft(els, draft, {
    onPick: (id) => {
      const r = pickDraft(draft, id);
      if (r) { state.relics.push(r.id); addScore(state, 100); showToast(els, `Drafted ${r.name}!`); }
      hideModal(els);
      game.loadStage(Math.min(6, state.stageIndex + 1));
      refreshUi();
    },
    onAct: (act) => {
      if (act === 'reroll') { if (rerollDraft(draft)) { hideModal(els); game.onStageClear(grade); } else showToast(els, 'No rerolls left'); }
      else { hideModal(els); game.loadStage(Math.min(6, state.stageIndex + 1)); refreshUi(); }
    },
  });
};

game.onStageFail = (s) => {
  const g = game.world.goals || [], lb = game.world.lastBreak;
  s.lastBreak = lb ? { ...lb, partName: lb.part === 'piston' ? 'Piston' : partDef(lb.part).name } : null;
  s.stars = g.filter((x) => x.done).length;
  s.goalLines = g.map((x) => (x.done ? '✓ ' : '○ ') + x.text).join(' · ');
  showDefeat(els, s, { onAct: (a) => { hideModal(els); if (a === 'retry' || a === 'improve') { game.loadStage(state.stageIndex); refreshUi(); } else showTitleScreen(); } });
};

function resize() {
  const w = Math.min(window.innerWidth, 1280);
  const h = Math.min(window.innerHeight, 720);
  canvas.width = 1280;
  canvas.height = 720;
  canvas.style.width = w + 'px';
  canvas.style.height = h + 'px';
}
window.addEventListener('resize', resize);
resize();

refreshUi();
setupShotMode(game, els, state, showTitleScreen, refreshUi);

startLoop((dt) => game.update(dt), () => renderScene(game));
