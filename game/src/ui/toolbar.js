// Bottom build & spawn toolbar (DOM): slim single-row edge strip.
// Every part shows its $cost; parts not yet unlocked for this stage show
// dimmed with a lock mark so the palette always reads full-size (V3 hid
// locked parts and the toolbar looked like a tiny timber/steel/cable set).
// Action buttons carry no key badge so all 10+ parts fit one 1280px row.
import { PARTS, PAYLOADS, PART_ORDER, PAYLOAD_ORDER, PART_KEY_FOR, PART_SHORT, PAYLOAD_SHORT, unlockedParts } from '../data/parts.js';

export function renderToolbar(state, world, els, callbacks) {
  const bar = els.toolbar;
  if (!bar) return;
  bar.innerHTML = '';
  const mk = (label, key, cost, active, cb, locked) => {
    const b = document.createElement('button');
    b.className = 'tool' + (active ? ' active' : '') + (locked ? ' locked' : '');
    b.innerHTML = (key ? `<span class="key">${key}</span>` : '') + label +
      (locked ? ` <span class="lock">S${locked}</span>` : '') +
      (typeof cost === 'number' ? ` <span class="cost">$${cost}</span>` : '');
    if (locked) b.disabled = true;
    else b.addEventListener('click', () => { cb(); });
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
  // First stage that unlocks a part (for the dimmed "S2" tag on locked parts).
  const unlockStage = (id) => {
    for (let i = 0; i <= 5; i++) if (unlockedParts(i).includes(id)) return i + 1;
    return 6;
  };
  // Show the first 10 parts: unlocked ones live, the next locked ones dimmed
  // with cost + unlock stage, so the palette never looks small.
  const shown = PART_ORDER.slice(0, 10);
  for (const id of shown) {
    const def = PARTS[id];
    const isLocked = !unlocked.includes(id);
    mk(PART_SHORT[id] || def.name, PART_KEY_FOR[id] || '', def.cost,
      state.selectedPart === id && state.selectedTool === 'part',
      () => callbacks.selectPart(id), isLocked ? unlockStage(id) : 0);
  }
  sep();
  for (const id of PAYLOAD_ORDER) {
    const def = PAYLOADS[id];
    mk(PAYLOAD_SHORT[id] || def.name, '', null,
      state.selectedTool === 'spawn' && state.selectedSpawn === id,
      () => callbacks.selectSpawn(id));
  }
  sep();
  mk('Sim', '', null, state.mode === 'sim', () => callbacks.toggleSim());
  mk('Reset', '', null, false, () => callbacks.resetSim());
  mk('Quake', '', null, false, () => callbacks.quake());
  mk('Blast', '', null, false, () => callbacks.detonate());
  mk('Slow', '', null, !!state.slowMo, () => callbacks.toggleSlowMo());
  mk('Stress', '', null, !!state.showStress, () => callbacks.toggleStress());
  mk('Undo', '', null, false, () => callbacks.undo());
}
