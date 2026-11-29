// Top HUD band: at most 2 clean rows (header/timer/score + goal rail). DOM-based.
import { partDef } from '../data/parts.js';

function peakKn(world) {
  let best = null, bestS = 0;
  for (const m of world.members || []) {
    if (!m.broken && (m.stress || 0) > bestS) { bestS = m.stress; best = { part: m.part, stress: m.stress }; }
  }
  for (const p of world.pistons || []) {
    if (!p.broken && (p.stress || 0) > bestS) { bestS = p.stress; best = { part: 'piston', stress: p.stress }; }
  }
  if (!best) return null;
  const bf = best.part === 'piston' ? 3200 : partDef(best.part).breakForce;
  return { pct: Math.round(bestS * 100), kn: (bestS * bf / 1000).toFixed(1) };
}

export function renderHud(state, world, els) {
  const hud = els.hud;
  if (!hud) return;
  const biome = world.biome;
  const goals = world.goals || [];
  const done = goals.filter((g) => g.done).length;
  const budgetLeft = Math.max(0, state.budget - state.spent);
  const heatPct = Math.round(state.heat);
  const heatLabel = state.heatTier === 3 ? 'HEAT III' : state.heatTier === 2 ? 'HEAT II' : state.heatTier === 1 ? 'HEAT I' : 'HEAT —';
  const peak = world.peakStress > 0 ? peakKn(world) : null;
  hud.innerHTML = '';
  const left = document.createElement('div');
  left.className = 'cluster';
  left.innerHTML =
    `<span class="pill"><b>CRAGRIG</b> ${biome.name}</span>` +
    `<span class="pill">SCORE <span class="num">${state.score}</span></span>` +
    `<span class="pill">BUDGET <span class="num">$${budgetLeft}</span></span>` +
    `<span class="pill">${heatLabel} <span class="num">${heatPct}%</span></span>` +
    (peak ? `<span class="pill">PEAK <span class="num">${peak.pct}% · ${peak.kn} kN</span></span>` : '');
  const right = document.createElement('div');
  right.className = 'cluster';
  right.innerHTML =
    (state.slowMo ? `<span class="pill">SLOW-MO <span class="num">0.25x</span></span>` : '') +
    `<span class="pill">GOALS <span class="num">${done}/${goals.length}</span></span>` +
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
