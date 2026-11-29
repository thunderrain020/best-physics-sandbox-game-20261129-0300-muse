// Top HUD band: 5-6 crisp pills on ONE row, scene first. SCORE / SEED /
// DIFFICULTY live on the stage & results cards, not in the main bar.
import { partDef } from '../data/parts.js';
import { goalsDoneCount } from '../systems/goals.js';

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
  const done = goalsDoneCount(goals);
  const stars = '★'.repeat(done) + '☆'.repeat(Math.max(0, goals.length - done));
  const budgetLeft = Math.max(0, state.budget - state.spent);
  const par = biome.parBudget || biome.par || state.budget;
  const heatPct = Math.round(state.heat);
  const heatLabel = state.heatTier === 3 ? 'HEAT III' : state.heatTier === 2 ? 'HEAT II' : state.heatTier === 1 ? 'HEAT I' : 'HEAT —';
  const peak = world.peakStress > 0 ? peakKn(world) : null;
  // Tremor badge: a compact top-left pill, never a floating mid-screen banner.
  const tremor = world.tremor && world.tremor.active
    ? `<span class="pill alert">M${world.tremor.magnitude || 6} TREMOR <span class="num">${world.tremor.duration || 6}s</span></span>` : '';
  // Ore-cart progress on the gorge span (24 px = 1 m).
  let cartPill = '';
  const cart = (world.payloads || []).find((p) => p.kind === 'cart');
  if (cart && biome.depot) {
    const total = Math.max(1, Math.round((biome.depot.x - -120) / 24));
    const m = Math.max(0, Math.min(total, Math.round((cart.x - -120) / 24)));
    cartPill = `<span class="pill">CART <span class="num">${m}/${total}m · CARGO 98%</span></span>`;
  }
  hud.innerHTML = '';
  const left = document.createElement('div');
  left.className = 'cluster';
  left.innerHTML =
    `<span class="pill"><b>CRAGRIG</b> ${biome.name}</span>` +
    tremor + cartPill +
    `<span class="pill">BUDGET <span class="num">$${budgetLeft}/$${par}</span></span>` +
    (peak ? `<span class="pill">PEAK <span class="num">${peak.pct}% ${peak.kn}kN</span></span>` : '');
  const right = document.createElement('div');
  right.className = 'cluster';
  right.innerHTML =
    (state.slowMo ? `<span class="pill">SLOW <span class="num">0.25x</span></span>` : '') +
    `<span class="pill">GOALS <span class="num">${done}/${goals.length} ${stars}</span></span>` +
    `<span class="pill">GRAV <span class="num">9.8 · WIND 0</span></span>` +
    `<span class="pill">${heatLabel} <span class="num">${heatPct}%</span></span>`;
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
