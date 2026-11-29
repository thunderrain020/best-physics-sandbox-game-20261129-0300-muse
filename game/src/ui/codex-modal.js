// Blueprints / Codex modal: parts, relics, sets, and how each system works.
import { PARTS, PAYLOADS } from '../data/parts.js';
import { RELICS, SETS } from '../data/relics.js';

export function showCodex(els, callbacks) {
  const modal = els.modal;
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
  const partRows = Object.entries(PARTS).map(([id, p]) =>
    `<p><b>${p.name}</b> — $${p.cost} · ${p.desc}</p>`).join('');
  const payloadRows = Object.entries(PAYLOADS).map(([id, p]) =>
    `<p><b>${p.name}</b> — mass ${p.mass} · ${p.desc}</p>`).join('');
  const setRows = Object.entries(SETS).map(([id, s]) =>
    `<p><b>${s.name}</b> — 2pc: ${s.bonus2} · 3pc: ${s.bonus3}</p>`).join('');
  const relicRows = RELICS.map((r) =>
    `<p><b>${r.name}</b> <span class="pill">${r.rarity}</span> — ${r.desc}</p>`).join('');
  modal.innerHTML = `<div class="card">
    <h1>Blueprints / Codex</h1>
    <h2>Structural Parts</h2>${partRows}
    <h2>Payloads</h2>${payloadRows}
    <h2>Relic Sets</h2>${setRows}
    <h2>Relics (18)</h2>${relicRows}
    <div class="row"><button class="btn" data-act="close">CLOSE</button></div>
  </div>`;
  modal.querySelectorAll('[data-act]').forEach((b) => {
    b.addEventListener('click', () => callbacks.onAct(b.getAttribute('data-act')));
  });
}
