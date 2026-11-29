// Bottom toolbar (DOM, V7): ONE tidy row — the full 14-part palette,
// categorized, every part priced. Throwables / vehicles / transport /
// view toggles live in a hidden SPAWN strip (toggle in the action pill),
// so the live canvas stays >= 80% unobstructed. A compact bottom-right
// action pill (Sim / Slow-mo / Quake / Blast / Reset / Spawn) sits above
// the toolbar; it is the third corner pill.
import { PARTS, PAYLOADS, PART_KEY_FOR, PART_SHORT, PAYLOAD_SHORT, unlockedParts } from '../data/parts.js';

const PART_GROUPS = [
  { label: 'STRUCTURE', ids: ['timber', 'steel', 'truss', 'shield', 'bearing'] },
  { label: 'TENSION', ids: ['cable', 'spring', 'bumper', 'clamp'] },
  { label: 'MACHINE', ids: ['piston', 'wheel', 'charge', 'bolt', 'counterweight'] },
];
const THROWABLES = ['boulder', 'crate'];
const VEHICLES = ['balloon', 'ram', 'winch', 'thrust'];
const HAULERS = ['cart', 'ball', 'barrel', 'rig'];

export function renderToolbar(state, world, els, callbacks) {
  const bar = els.toolbar;
  if (!bar) return;
  bar.innerHTML = '';
  const row = (cls) => {
    const r = document.createElement('div');
    r.className = 'trow' + (cls ? ' ' + cls : '');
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
  // Spawn strip (hidden by default): throwables, vehicles, haulers,
  // transport and view toggles — everything the old rows 2-3 held.
  if (state.showSpawn) {
    const r2 = row('spawn');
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
    sep(r2);
    mk(r2, 'Undo', '', null, false, () => callbacks.undo());
    mk(r2, 'Redo', '', null, false, () => callbacks.redo());
    mk(r2, '⏮ Rewind', '', null, false, () => callbacks.rewind());
    mk(r2, 'Step ▶', '', null, false, () => callbacks.stepOnce());
    mk(r2, '↻ Replay', '', null, false, () => callbacks.replay());
    sep(r2);
    mk(r2, 'Grid', '', null, !!state.gridSnap, () => callbacks.toggleGrid());
    mk(r2, 'Blueprint', '', null, !!state.blueprint, () => callbacks.toggleBlueprint());
    mk(r2, 'Force', '', null, !!state.showForces, () => callbacks.toggleForces());
    mk(r2, 'Stress', '', null, !!state.showStress, () => callbacks.toggleStress());
  }
  // Bottom-right action pill: Sim / slow-mo / Quake / Blast / Reset / Spawn.
  const pill = document.createElement('div');
  pill.className = 'actions-pill';
  bar.appendChild(pill);
  mk(pill, state.mode === 'sim' ? '■ Build' : '▶ Sim', '', null, state.mode === 'sim', () => callbacks.toggleSim());
  mk(pill, '0.25x Slow', '', null, !!state.slowMo, () => callbacks.toggleSlowMo());
  mk(pill, 'Quake', '', null, false, () => callbacks.quake());
  mk(pill, 'Blast', '', null, false, () => callbacks.detonate());
  mk(pill, 'Reset', '', null, false, () => callbacks.resetSim());
  mk(pill, state.showSpawn ? 'Spawn ▴' : 'Spawn ▾', '', null, !!state.showSpawn, () => {
    state.showSpawn = !state.showSpawn;
    renderToolbar(state, world, els, callbacks);
  });
}
