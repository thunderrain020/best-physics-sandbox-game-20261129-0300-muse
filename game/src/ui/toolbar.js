// Bottom build & spawn toolbar (DOM): slim single-row edge strip.
// Only the parts unlocked for the current stage show; primary parts carry
// their digit hotkey badge. Payloads use short labels to keep one row.
import { PARTS, PAYLOADS, PART_ORDER, PAYLOAD_ORDER, PART_KEY_FOR, PART_SHORT, PAYLOAD_SHORT, unlockedParts } from '../data/parts.js';

export function renderToolbar(state, world, els, callbacks) {
  const bar = els.toolbar;
  if (!bar) return;
  bar.innerHTML = '';
  const mk = (label, key, cost, active, cb) => {
    const b = document.createElement('button');
    b.className = 'tool' + (active ? ' active' : '');
    b.innerHTML = (key ? `<span class="key">${key}</span>` : '') + label +
      (typeof cost === 'number' ? ` <span class="cost">$${cost}</span>` : '');
    b.addEventListener('click', () => { cb(); });
    bar.appendChild(b);
    return b;
  };
  const sep = () => {
    const s = document.createElement('span');
    s.textContent = '|';
    s.style.opacity = '0.4';
    bar.appendChild(s);
  };

  const unlocked = unlockedParts(state.stageIndex);
  for (const id of PART_ORDER) {
    if (!unlocked.includes(id)) continue;
    const def = PARTS[id];
    // Cost hidden on the strip (it lives in the codex) so all stages fit one row.
    mk(PART_SHORT[id] || def.name, PART_KEY_FOR[id] || '', null,
      state.selectedPart === id && state.selectedTool === 'part',
      () => callbacks.selectPart(id));
  }
  sep();
  for (const id of PAYLOAD_ORDER) {
    const def = PAYLOADS[id];
    mk(PAYLOAD_SHORT[id] || def.name, '', null,
      state.selectedTool === 'spawn' && state.selectedSpawn === id,
      () => callbacks.selectSpawn(id));
  }
  sep();
  mk('Sim', 'Space', null, state.mode === 'sim', () => callbacks.toggleSim());
  mk('Reset', 'R', null, false, () => callbacks.resetSim());
  mk('Quake', 'T', null, false, () => callbacks.quake());
  mk('Blast', 'E', null, false, () => callbacks.detonate());
  mk('Slow', 'V', null, !!state.slowMo, () => callbacks.toggleSlowMo());
  mk('Stress', 'X', null, !!state.showStress, () => callbacks.toggleStress());
  mk('Undo', 'Z', null, false, () => callbacks.undo());
}
