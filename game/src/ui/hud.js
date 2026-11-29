// Top HUD band: AT MOST 3 high-contrast corner pills, scene first (V7).
// Left: STAGE x/18 · 4 MODES · OPEN YARD badge (+ tremor pill while a
// quake is live). Right: BUDGET + stars pill only. Everything else lives
// in the post-run report or the Contract drawer, never in the top bar.
import { stageNoOf } from '../data/biomes.js';
import { goalsDoneCount } from '../systems/goals.js';

export function renderHud(state, world, els) {
  const hud = els.hud;
  if (!hud) return;
  const biome = world.biome;
  const budgetLeft = Math.max(0, state.budget - state.spent);
  const par = biome.parBudget || biome.par || state.budget;
  const goals = world.goals || [];
  const done = goalsDoneCount(goals);
  const stars = '★'.repeat(done) + '☆'.repeat(Math.max(0, goals.length - done));
  // Tremor badge: a compact top-left pill, never a floating mid-screen banner.
  const tremor = world.tremor && world.tremor.active
    ? `<span class="pill alert">M${world.tremor.magnitude || 6} TREMOR <span class="num">${world.tremor.duration || 6}s</span></span>` : '';
  hud.innerHTML = '';
  const left = document.createElement('div');
  left.className = 'cluster';
  left.innerHTML =
    `<span class="pill"><b>STAGE ${stageNoOf(state)}/18 · 4 MODES · OPEN YARD</b></span>` + tremor;
  const right = document.createElement('div');
  right.className = 'cluster';
  right.innerHTML =
    `<span class="pill">BUDGET <span class="num">$${budgetLeft}/$${par}</span> <span class="num">${stars}</span></span>`;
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
