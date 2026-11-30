// Illustrated title & engineering hub (DOM modal). Menu stack, difficulty, save slots.
import { BIOMES } from '../data/biomes.js';
import { loadSlots } from '../core/storage.js';

export function showTitle(els, state, callbacks) {
  const modal = els.modal;
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
  const slots = loadSlots();
  const slotHtml = slots.map((s, i) => {
    if (!s) return `<span class="pill">SLOT ${i + 1} — EMPTY</span>`;
    return `<span class="pill">SLOT ${i + 1} — ${s.stageName || ''} · ${s.score || 0} pts</span>`;
  }).join('');
  modal.innerHTML = `<div class="card">
    <h1>CragRig: Truss &amp; Tremor</h1>
    <p>Quarry Chief Engineer. Build bridges, towers, catapults and demolition rigs from breakable beams, cables, pistons and charges — then stress-test them against ore carts, boulders and Magnitude-6 tremors.</p>
    <h2>Stage Roadmap</h2>
    <p>${BIOMES.map((b) => `${b.short} ${b.name}`).join(' · ')} · FP Freeplay</p>
    <div class="row">
      <button class="btn" data-act="continue">CONTINUE</button>
      <button class="btn" data-act="new">NEW RUN</button>
      <button class="btn ghost" data-act="endless">ENDLESS ${state.endlessUnlocked ? '' : '🔒'}</button>
      <button class="btn ghost" data-act="codex">BLUEPRINTS / CODEX</button>
      <button class="btn ghost" data-act="feats">FEATS</button>
      <button class="btn ghost" data-act="howto">HOW TO PLAY</button>
    </div>
    <h2>Difficulty</h2>
    <div class="row">
      ${['Calm', 'Standard', 'Hard'].map((d) => `<button class="btn ${state.difficulty === d ? '' : 'ghost'}" data-diff="${d}">${d.toUpperCase()}</button>`).join('')}
    </div>
    <h2>Saved Runs (3/3)</h2>
    <div class="row">${slotHtml}</div>
    <p><span class="pill">${state.seedLabel}</span> <span class="pill">DAILY SEED ${state.dailySeed ? 'ON' : 'OFF'}</span></p>
    <p>7-tile feature strip: <b>6 BIOMES · 20 PARTS · 18 RELICS · 3 SETS · 18 FEATS · 3 TIERS · FREEPLAY</b></p>
    <p style="font-size:13px">Build with mouse · Simulate with Space · Drive wheels A/D · Pistons W/S · Quake T · Detonate E · Reset R · Undo Z</p>
  </div>`;
  modal.querySelectorAll('[data-act]').forEach((b) => {
    b.addEventListener('click', () => callbacks.onAct(b.getAttribute('data-act')));
  });
  modal.querySelectorAll('[data-diff]').forEach((b) => {
    b.addEventListener('click', () => callbacks.onDifficulty(b.getAttribute('data-diff')));
  });
}

export function hideModal(els) {
  const modal = els.modal;
  modal.classList.add('hidden');
  modal.classList.remove('corner');
  modal.setAttribute('aria-hidden', 'true');
  modal.innerHTML = '';
}
