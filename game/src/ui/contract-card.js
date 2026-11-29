// Contract Card (DOM, top-right below the HUD): the stage contract with
// chores, live star rating and par budget — plus the compact post-run
// "WHAT BROKE" failure report in demo / failure mode. Proves the campaign,
// contracts and fix loop in-frame instead of pure sim telemetry.
import { partDef } from '../data/parts.js';
import { STAGE_MODES } from '../data/biomes.js';
import { goalsDoneCount, gradeFromGoals } from '../systems/goals.js';
import { topStressed } from '../render/stress-labels.js';

// Joint-load sparkline: the staged run's load history as a tiny SVG.
function sparkline(world) {
  const hist = world.loadHistory || [];
  if (hist.length < 2) return '';
  const w = 221, h = 26, max = 1.4;
  const pts = hist.map((v, i) => `${(i / (hist.length - 1)) * w},${h - 2 - (Math.min(v, max) / max) * (h - 4)}`).join(' ');
  return `<svg class="cc-spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline points="${pts}" fill="none" stroke="#f0a830" stroke-width="1.5"/><line x1="0" y1="${h - 2 - (1 / max) * (h - 4)}" x2="${w}" y2="${h - 2 - (1 / max) * (h - 4)}" stroke="#e63946" stroke-width="1" stroke-dasharray="4 3"/></svg>`;
}

function ladderRows(world, n) {
  const rows = topStressed(world, n);
  if (!rows.length) return '';
  return rows.map((r) => {
    const pct = Math.round(r.stress * 100);
    const hot = r.stress >= 0.75 ? ' hot' : '';
    return `<div class="cc-ladder${hot}"><span>${r.label}</span><b>${pct}% ${r.tc} · ${r.kn.toFixed(1)} kN</b></div>`;
  }).join('');
}

export function renderContractCard(game, els, refreshUi) {
  const box = els.contract;
  if (!box) return;
  const { state, world } = game;
  const biome = world.biome;
  const goals = world.goals || [];
  const done = goalsDoneCount(goals);
  const stars = '★'.repeat(done) + '☆'.repeat(Math.max(0, goals.length - done));
  const par = biome.parBudget || biome.par || state.budget;
  const stageNo = state.stageIndex >= 6 ? 'FP' : `${state.stageIndex + 1}/6`;
  const goalLines = goals.map((g) => {
    const mark = g.done ? '✓' : '○';
    return `<div class="cc-goal ${g.done ? 'done' : ''}"><span>${mark}</span> ${g.text}</div>`;
  }).join('');
  const modesLine = `<div class="cc-row cc-modes">${STAGE_MODES.join(' · ')}</div>`;

  if (state.showFailureReport && (world.brokenCount || 0) > 0) {
    const lb = world.lastBreak;
    const brokenPart = lb ? (lb.part === 'piston' ? 'Piston' : partDef(lb.part).name) : 'Timber Beam';
    const knLine = lb ? `${lb.kn.toFixed(1)} kN on ${lb.limit.toFixed(1)} kN limit` : 'over limit';
    // Exact failure line: member, actual vs capacity, sim time, snapped count.
    const exact = lb && lb.label
      ? `${lb.label} snapped at ${lb.kn.toFixed(0)} kN (holds ${lb.limit.toFixed(0)}) @ ${(lb.at || 0).toFixed(1)}s · ${lb.count || world.brokenCount} snapped joints`
      : `${brokenPart} · ${knLine}`;
    const peak = world.peakStress || 0;
    const peakPct = Math.min(100, Math.round(peak * 100));
    const peakRow = topStressed(world, 1)[0];
    const peakKn = peakRow ? peakRow.kn.toFixed(1) : '—';
    const ladder3 = ladderRows(world, 3);
    box.innerHTML = `<div class="contract-card failure">
      <div class="cc-head"><b>WHAT BROKE</b><span class="cc-grade">GRADE ${gradeFromGoals(goals)}</span></div>
      <div class="cc-title">${exact}</div>
      <div class="cc-row">Beams snapped: <b>${world.brokenCount}</b> · Goals ${done}/${goals.length} ${stars}</div>
      <div class="cc-meter"><i style="width:${peakPct}%"></i></div>
      <div class="cc-row">PEAK LOAD <b>${peakPct}%</b> · ${peakKn} kN peak</div>
      ${sparkline(world)}
      ${ladder3 ? `<div class="cc-sub">STRESS LADDER — TOP LOADED MEMBERS</div>${ladder3}` : ''}
      ${goalLines}
      <div class="cc-row cc-btns"><button class="cc-btn" data-act="improve">IMPROVE BUILD (B)</button><button class="cc-btn ghost" data-act="retry">RETRY</button></div>
    </div>`;
    box.querySelectorAll('[data-act]').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.getAttribute('data-act') === 'retry') game.loadStage(state.stageIndex);
        state.showFailureReport = false;
        refreshUi();
      });
    });
    return;
  }

  const ladder2 = ladderRows(world, 2);
  box.innerHTML = `<div class="contract-card">
    <div class="cc-head"><b>STAGE ${stageNo} · ${biome.name.toUpperCase()}</b><span class="cc-stars">${stars}</span></div>
    <div class="cc-row cc-badge">${biome.mode || 'Bridge + Quake'} · 4 MODES · OPEN YARD (SANDBOX)</div>
    ${modesLine}
    <div class="cc-row">Par <b>$${par}</b> · Budget <b>$${Math.max(0, state.budget - state.spent)}</b> left</div>
    <div class="cc-row cc-sidejob">SIDE JOB: ${biome.sideJob || 'Haul salvage · +$100'}</div>
    <div class="cc-row">Attempts <b>${state.attempts || 1}</b> · Best run <b>${state.bestRun || 0}</b></div>
    ${goalLines}
    ${ladder2 ? `<div class="cc-sub">STRESS LADDER</div>${ladder2}` : ''}
  </div>`;
}
