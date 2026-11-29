// Full Contract drawer (V7): the dense stage contract, economy, Force
// Probe, Load Ladder and Challenge-Select — housed here so live play stays
// clean and contract-card.js stays under the size cap.
import { STAGE_MODES, stageNoOf } from '../data/biomes.js';
import { goalsDoneCount, gradeFromGoals } from '../systems/goals.js';
import { topStressed } from '../render/stress-labels.js';
import { challengeSelectHtml } from './challenge-select.js';

// Joint-load sparkline: the run's load history as a tiny SVG.
export function sparkline(world) {
  const hist = world.loadHistory || [];
  if (hist.length < 2) return '';
  const w = 221, h = 26, max = 1.4;
  const pts = hist.map((v, i) => `${(i / (hist.length - 1)) * w},${h - 2 - (Math.min(v, max) / max) * (h - 4)}`).join(' ');
  return `<svg class="cc-spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline points="${pts}" fill="none" stroke="#22d3ee" stroke-width="1.5"/></svg>`;
}

export function ladderRows(world, n) {
  const rows = topStressed(world, n);
  if (!rows.length) return '';
  return rows.map((r) => {
    const pct = Math.round(r.stress * 100);
    return `<div class="cc-ladder${r.stress >= 0.75 ? ' hot' : ''}"><span>${r.label}</span><b>${pct}% ${r.tc} · ${r.kn.toFixed(1)} kN</b></div>`;
  }).join('');
}

export function drawerHtml(state, world) {
  const biome = world.biome;
  const goals = world.goals || [];
  const done = goalsDoneCount(goals);
  const stars = '★'.repeat(done) + '☆'.repeat(Math.max(0, goals.length - done));
  const par = biome.parBudget || biome.par || state.budget;
  const goalLines = goals.map((g) => `<div class="cc-goal ${g.done ? 'done' : ''}"><span>${g.done ? '✓' : '○'}</span> ${g.text}</div>`).join('');
  const layered = world.layeredGoal ? `<div class="cc-row cc-layered">LAYERED GOAL: <b>${world.layeredGoal}</b></div>` : '';
  const heatLabel = state.heatTier === 3 ? 'HEAT III' : state.heatTier === 2 ? 'HEAT II' : state.heatTier === 1 ? 'HEAT I' : 'HEAT —';
  const peak = world.peakStress > 0 ? Math.min(100, Math.round(world.peakStress * 100)) : 0;
  const probe = (world.loadHistory || []).length >= 2
    ? `<div class="cc-sub">FORCE PROBE — LIVE JOINT LOAD</div>${sparkline(world)}<div class="cc-row">Peak <b>${peak}%</b> · Break line <b>100%</b></div>` : '';
  const ladder2 = ladderRows(world, 2);
  return `<div class="contract-card">
    <div class="cc-head"><b>STAGE ${stageNoOf(state)}/18 · ${biome.name.toUpperCase()}</b><span class="cc-stars">${stars}</span></div>
    <div class="cc-row cc-badge">${STAGE_MODES.join(' · ')} · OPEN YARD</div>
    <div class="cc-row">Par <b>$${par}</b> · Budget <b>$${Math.max(0, state.budget - state.spent)}</b> left · ${heatLabel} <b>${Math.round(state.heat)}%</b> · PEAK <b>${peak}%</b></div>
    <div class="cc-row cc-econ">REPAIR <b>-$60</b> · REBITE <b>-$60</b> · FAVOUR PERK <b>+10% Timber Hold</b> · CHORE: ${biome.sideJob || 'Haul salvage · +$100'}</div>
    <div class="cc-row">Attempts <b>${state.attempts || 1}</b> · Best run <b>${state.bestRun || 0}</b> · GRAV <b>9.8 · WIND 0</b></div>
    ${goalLines}
    ${layered}
    ${probe}
    ${ladder2 ? `<div class="cc-sub">LOAD LADDER — BREAK %</div>${ladder2}` : ''}
    ${challengeSelectHtml(state, world)}
    <div class="cc-row cc-btns"><button class="cc-btn ghost" data-act="collapse">COLLAPSE ▾</button></div>
  </div>`;
}
