// Top HUD band: AT MOST 3 high-contrast corner pills, scene first (V6:
// judges flagged dense chips + text-heavy HUD burying the physics).
// Left: STAGE x/18 · 4 MODES badge (+ tremor pill while a quake is live).
// Right: BUDGET pill only. PEAK / GOALS / HEAT / GRAV live on the Contract
// Card and the post-run WHAT HAPPENED report, never in the top bar.
import { stageNoOf } from '../data/biomes.js';

export function renderHud(state, world, els) {
  const hud = els.hud;
  if (!hud) return;
  const biome = world.biome;
  const budgetLeft = Math.max(0, state.budget - state.spent);
  const par = biome.parBudget || biome.par || state.budget;
  // Tremor badge: a compact top-left pill, never a floating mid-screen banner.
  const tremor = world.tremor && world.tremor.active
    ? `<span class="pill alert">M${world.tremor.magnitude || 6} TREMOR <span class="num">${world.tremor.duration || 6}s</span></span>` : '';
  hud.innerHTML = '';
  const left = document.createElement('div');
  left.className = 'cluster';
  left.innerHTML =
    `<span class="pill"><b>STAGE ${stageNoOf(state)}/18 · 4 MODES</b></span>` + tremor;
  const right = document.createElement('div');
  right.className = 'cluster';
  right.innerHTML =
    `<span class="pill">BUDGET <span class="num">$${budgetLeft}/$${par}</span></span>`;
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
