// Bottom build & spawn toolbar (DOM): two slim rows.
// Row 1: the FULL 14-part palette, categorized, every part priced — locked
// parts show dimmed with their unlock stage so the palette never looks small.
// Row 2: payloads + sim actions + Rewind/Step/Replay transport + Grid /
// Blueprint / Force View toggles. Action buttons carry no key badge so the
// rows fit one 1280px screen.
import { PARTS, PAYLOADS, PART_ORDER, PAYLOAD_ORDER, PART_KEY_FOR, PART_SHORT, PAYLOAD_SHORT, unlockedParts } from '../data/parts.js';

// Category groups for the 14-part palette (V5: never look like a tiny set).
const PART_GROUPS = [
  { label: 'STRUCTURE', ids: ['timber', 'steel', 'truss', 'shield', 'bearing'] },
  { label: 'TENSION', ids: ['cable', 'spring', 'bumper', 'clamp'] },
  { label: 'MACHINE', ids: ['piston', 'wheel', 'charge', 'bolt', 'counterweight'] },
];

export function renderToolbar(state, world, els, callbacks) {
  const bar = els.toolbar;
  if (!bar) return;
  bar.innerHTML = '';
  const row = () => {
    const r = document.createElement('div');
    r.className = 'trow';
    bar.appendChild(r);
    return r;
  };
  const mk = (parent, label, key, cost, active, cb, locked) => {
    const b = document.createElement('button');
    b.className = 'tool' + (active ? ' active' : '') + (locked ? ' locked' : '');
    b.innerHTML = (key ? `<span class="key">${key}</span>` : '') + label +
      (locked ? ` <span class="lock">S${locked}</span>` : '') +
      (typeof cost === 'number' ? ` <span class="cost">$${cost}</span>` : '');
    if (locked) b.disabled = true;
    else b.addEventListener('click', () => { cb(); });
    parent.appendChild(b);
    return b;
  };
  const cat = (parent, label) => {
    const s = document.createElement('span');
    s.className = 'tcat';
    s.textContent = label;
    parent.appendChild(s);
  };
  const sep = (parent) => {
    const s = document.createElement('span');
    s.textContent = '|';
    s.style.opacity = '0.4';
    parent.appendChild(s);
  };

  const unlocked = unlockedParts(state.stageIndex);
  // First stage that unlocks a part (for the dimmed "S2" tag on locked parts).
  const unlockStage = (id) => {
    for (let i = 0; i <= 5; i++) if (unlockedParts(i).includes(id)) return i + 1;
    return 6;
  };
  // Row 1: all 14 parts, categorized.
  const r1 = row();
  for (const g of PART_GROUPS) {
    cat(r1, g.label);
    for (const id of g.ids) {
      const def = PARTS[id];
      const isLocked = !unlocked.includes(id);
      mk(r1, PART_SHORT[id] || def.name, PART_KEY_FOR[id] || '', def.cost,
        state.selectedPart === id && state.selectedTool === 'part',
        () => callbacks.selectPart(id), isLocked ? unlockStage(id) : 0);
    }
  }
  // Row 2: payloads + sim actions + transport + view toggles.
  const r2 = row();
  for (const id of PAYLOAD_ORDER) {
    const def = PAYLOADS[id];
    mk(r2, PAYLOAD_SHORT[id] || def.name, '', null,
      state.selectedTool === 'spawn' && state.selectedSpawn === id,
      () => callbacks.selectSpawn(id));
  }
  sep(r2);
  mk(r2, 'Sim', '', null, state.mode === 'sim', () => callbacks.toggleSim());
  mk(r2, 'Reset', '', null, false, () => callbacks.resetSim());
  mk(r2, 'Quake', '', null, false, () => callbacks.quake());
  mk(r2, 'Blast', '', null, false, () => callbacks.detonate());
  mk(r2, 'Slow', '', null, !!state.slowMo, () => callbacks.toggleSlowMo());
  mk(r2, 'Stress', '', null, !!state.showStress, () => callbacks.toggleStress());
  mk(r2, 'Undo', '', null, false, () => callbacks.undo());
  mk(r2, 'Redo', '', null, false, () => callbacks.redo());
  sep(r2);
  mk(r2, '⏮ Rewind', '', null, false, () => callbacks.rewind());
  mk(r2, 'Step ▶', '', null, false, () => callbacks.stepOnce());
  mk(r2, '↻ Replay', '', null, false, () => callbacks.replay());
  sep(r2);
  mk(r2, 'Grid', '', null, !!state.gridSnap, () => callbacks.toggleGrid());
  mk(r2, 'Blueprint', '', null, !!state.blueprint, () => callbacks.toggleBlueprint());
  mk(r2, 'Force', '', null, !!state.showForces, () => callbacks.toggleForces());
}
