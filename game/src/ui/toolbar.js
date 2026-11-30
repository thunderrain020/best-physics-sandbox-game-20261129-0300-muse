// Bottom build & spawn toolbar (DOM). Parts, spawners, tools, sim controls.
import { PARTS, PAYLOADS, PART_ORDER, PAYLOAD_ORDER } from '../data/parts.js';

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
  // FIX #1: during live simulation the 20-part wall docks off-canvas — only a
  // slim sim strip (Stop / Reset / Quake) stays, so >=80% stays live gameplay.
  if (state.mode === 'sim') {
    bar.classList.add('slim');
    mk('Stop', 'Space', null, true, () => callbacks.toggleSim());
    mk('Reset', 'R', null, false, () => callbacks.resetSim());
    mk('Quake', 'T', null, false, () => callbacks.quake());
    return;
  }
  bar.classList.remove('slim');

  for (const id of PART_ORDER) {
    const def = PARTS[id];
    const unlocked = (world.unlockedParts || PART_ORDER).includes(id);
    if (!unlocked) continue;
    mk(def.name, '', def.cost, state.selectedPart === id && state.selectedTool === 'part', () => callbacks.selectPart(id));
  }
  const sep1 = document.createElement('span');
  sep1.textContent = '|';
  sep1.style.opacity = '0.4';
  bar.appendChild(sep1);
  for (const id of PAYLOAD_ORDER) {
    const def = PAYLOADS[id];
    mk(def.name, '', null, state.selectedTool === 'spawn' && state.selectedSpawn === id, () => callbacks.selectSpawn(id));
  }
  const sep2 = document.createElement('span');
  sep2.textContent = '|';
  sep2.style.opacity = '0.4';
  bar.appendChild(sep2);
  mk('Simulate', 'Space', null, state.mode === 'sim', () => callbacks.toggleSim());
  mk('Reset', 'R', null, false, () => callbacks.resetSim());
  mk('Quake', 'T', null, false, () => callbacks.quake());
  mk('Detonate', 'E', null, false, () => callbacks.detonate());
  mk('Undo', 'Z', null, false, () => callbacks.undo());
}
