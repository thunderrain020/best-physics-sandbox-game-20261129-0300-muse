// Between-stage roguelite Pick-1-of-3 draft + Blueprint Ledger (DOM modal).
import { setName, setColor } from '../data/sets.js';

export function showDraft(els, draft, callbacks) {
  const modal = els.modal;
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
  const cards = draft.options.map((r) => `
    <div class="card" style="flex:1;min-width:180px;border-top:4px solid ${setColor(r.set)}">
      <h2 style="margin-top:0">${r.name}</h2>
      <p><span class="pill">${r.rarity}</span> <span class="pill">${setName(r.set)}</span></p>
      <p>${r.desc}</p>
      <button class="btn" data-pick="${r.id}">DRAFT THIS</button>
    </div>`).join('');
  modal.innerHTML = `<div class="card">
    <h1>Stage Clear — Draft a Relic</h1>
    <p>Pick 1 of 3. Set bonuses: 2 pieces unlock a bonus, 3 pieces unlock the greater bonus.</p>
    <div class="row">${cards}</div>
    <div class="row">
      <button class="btn ghost" data-act="reroll">REROLL (${draft.rerolls} left)</button>
      <button class="btn ghost" data-act="skip">SKIP DRAFT</button>
    </div>
    <h2>Blueprint Ledger</h2>
    <p>Owned relics: ${(draft.owned || []).join(', ') || 'none yet'}. Sets: Ironworks Guild · Seismic Rig · Quarry Blaster.</p>
  </div>`;
  modal.querySelectorAll('[data-pick]').forEach((b) => {
    b.addEventListener('click', () => callbacks.onPick(b.getAttribute('data-pick')));
  });
  modal.querySelectorAll('[data-act]').forEach((b) => {
    b.addEventListener('click', () => callbacks.onAct(b.getAttribute('data-act')));
  });
}
