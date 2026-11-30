// Top HUD band: at most 2 clean rows (header/timer/score + goal rail). DOM-based.
import { relicById } from '../data/relics.js';

export function renderHud(state, world, els) {
  const hud = els.hud;
  if (!hud) return;
  const biome = world.biome;
  const goals = world.goals || [];
  const done = goals.filter((g) => g.done).length;
  const budgetLeft = Math.max(0, state.budget - state.spent);
  const heatPct = Math.round(state.heat);
  const heatLabel = state.heatTier === 3 ? 'HEAT III' : state.heatTier === 2 ? 'HEAT II' : state.heatTier === 1 ? 'HEAT I' : 'HEAT —';
  const stars = '★'.repeat(done) + '☆'.repeat(Math.max(0, goals.length - done));
  hud.innerHTML = '';
  const left = document.createElement('div');
  left.className = 'cluster';
  left.innerHTML =
    `<span class="pill"><b>CRAGRIG</b> ${biome.name}</span>` +
    `<span class="pill">SCORE <span class="num">${state.score}</span></span>` +
    `<span class="pill">BUDGET <span class="num">$${budgetLeft}</span></span>` +
    `<span class="pill">PAR <span class="num">$${biome.par || biome.budget}</span></span>` +
    `<span class="pill">${heatLabel} <span class="num">${heatPct}%</span></span>`;
  const right = document.createElement('div');
  right.className = 'cluster';
  const relic = state.relics.length ? relicById(state.relics[state.relics.length - 1]) : null;
  right.innerHTML =
    `<span class="pill">GOALS <span class="num">${done}/${goals.length}</span></span>` +
    `<span class="pill"><span class="num">${stars}</span></span>` +
    (relic ? `<span class="pill">RELIC <span class="num">${relic.name}</span></span>` : '') +
    `<span class="pill">${state.seedLabel}</span>` +
    `<span class="pill">${state.difficulty}</span>`;
  hud.appendChild(left);
  hud.appendChild(right);
}

export function showToast(els, text, ms) {
  const toast = els.toast;
  if (!toast) return;
  toast.textContent = text;
  toast.classList.remove('hidden');
  toast.setAttribute('aria-hidden', 'false');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    toast.classList.add('hidden');
    toast.setAttribute('aria-hidden', 'true');
  }, ms || 2200);
}
