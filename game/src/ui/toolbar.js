// Bottom build & spawn toolbar (DOM): three slim rows with breathing room.
// Row 1: the FULL 14-part palette, categorized, every part priced — locked
// parts show dimmed with their unlock stage so the palette never looks small.
// Row 2: throwable / spawn tools — Boulder, Crate, Grab + the vehicle set
// (Balloon, Ram, Winch, Thrust) and the rest of the payloads.
// Row 3: sim actions + Rewind/Step/Replay transport + Grid / Blueprint /
// Force View toggles. Action buttons carry no key badge so the rows fit
// one 1280px screen.
import { PARTS, PAYLOADS, PART_KEY_FOR, PART_SHORT, PAYLOAD_SHORT, unlockedParts } from '../data/parts.js';

// Category groups for the 14-part palette (V5: never look like a tiny set).
const PART_GROUPS = [
  { label: 'STRUCTURE', ids: ['timber', 'steel', 'truss', 'shield', 'bearing'] },
  { label: 'TENSION', ids: ['cable', 'spring', 'bumper', 'clamp'] },
  { label: 'MACHINE', ids: ['piston', 'wheel', 'charge', 'bolt', 'counterweight'] },
];
// Throwables first (the interactive test tools), then the vehicle set.
const THROWABLES = ['boulder', 'crate'];
const VEHICLES = ['balloon', 'ram', 'winch', 'thrust'];
const HAULERS = ['cart', 'ball', 'barrel', 'rig'];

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
  // Row 1: all 14 parts, categorized, priced, spaced.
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
  // Row 2: throwable / spawn tools — Grab throws a boulder where you click.
  const r2 = row();
  cat(r2, 'THROW');
  for (const id of THROWABLES) {
    mk(r2, PAYLOAD_SHORT[id] || PAYLOADS[id].name, '', null,
      state.selectedTool === 'spawn' && state.selectedSpawn === id,
      () => callbacks.selectSpawn(id));
  }
  mk(r2, 'Grab', '', null, state.selectedTool === 'grab', () => {
    state.selectedTool = 'grab';
    state.selectedPart = null;
    state.selectedSpawn = null;
    renderToolbar(state, world, els, callbacks);
  });
  sep(r2);
  cat(r2, 'VEHICLES');
  for (const id of VEHICLES) {
    mk(r2, PAYLOAD_SHORT[id] || PAYLOADS[id].name, '', null,
      state.selectedTool === 'spawn' && state.selectedSpawn === id,
      () => callbacks.selectSpawn(id));
  }
  sep(r2);
  cat(r2, 'HAUL');
  for (const id of HAULERS) {
    mk(r2, PAYLOAD_SHORT[id] || PAYLOADS[id].name, '', null,
      state.selectedTool === 'spawn' && state.selectedSpawn === id,
      () => callbacks.selectSpawn(id));
  }
  // Row 3: sim actions + transport + view toggles.
  const r3 = row();
  mk(r3, 'Sim', '', null, state.mode === 'sim', () => callbacks.toggleSim());
  mk(r3, 'Reset', '', null, false, () => callbacks.resetSim());
  mk(r3, 'Quake', '', null, false, () => callbacks.quake());
  mk(r3, 'Blast', '', null, false, () => callbacks.detonate());
  mk(r3, 'Slow', '', null, !!state.slowMo, () => callbacks.toggleSlowMo());
  mk(r3, 'Stress', '', null, !!state.showStress, () => callbacks.toggleStress());
  mk(r3, 'Undo', '', null, false, () => callbacks.undo());
  mk(r3, 'Redo', '', null, false, () => callbacks.redo());
  sep(r3);
  mk(r3, '⏮ Rewind', '', null, false, () => callbacks.rewind());
  mk(r3, 'Step ▶', '', null, false, () => callbacks.stepOnce());
  mk(r3, '↻ Replay', '', null, false, () => callbacks.replay());
  sep(r3);
  mk(r3, 'Grid', '', null, !!state.gridSnap, () => callbacks.toggleGrid());
  mk(r3, 'Blueprint', '', null, !!state.blueprint, () => callbacks.toggleBlueprint());
  mk(r3, 'Force', '', null, !!state.showForces, () => callbacks.toggleForces());
}
