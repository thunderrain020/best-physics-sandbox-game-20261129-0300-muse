// Feats / achievements modal (DOM).
import { FEATS } from '../data/feats.js';

export function showFeats(els, unlocked, callbacks) {
  const modal = els.modal;
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
  const rows = FEATS.map((f) => {
    const got = (unlocked || []).includes(f.id);
    return `<p>${got ? '★' : '☆'} <b>${f.name}</b> — ${f.desc}</p>`;
  }).join('');
  const count = (unlocked || []).length;
  modal.innerHTML = `<div class="card">
    <h1>Feats &amp; Achievements</h1>
    <p>Unlocked ${count} / ${FEATS.length}</p>
    ${rows}
    <div class="row"><button class="btn" data-act="close">CLOSE</button></div>
  </div>`;
  modal.querySelectorAll('[data-act]').forEach((b) => {
    b.addEventListener('click', () => callbacks.onAct(b.getAttribute('data-act')));
  });
}
