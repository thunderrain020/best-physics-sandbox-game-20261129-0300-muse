// Contract Card (DOM, top-right): stage contract + stars + par, and the
// compact post-run WHAT HAPPENED report. V6: unified STAGE x/18 badge,
// repair economy + favour perks, Challenge-Select strip, live Force Probe
// graph, exact kN-vs-limit failure lines, Fix Grade, Load Ladder break %.
import { partDef } from '../data/parts.js';
import { STAGE_MODES, stageNoOf } from '../data/biomes.js';
import { goalsDoneCount, gradeFromGoals } from '../systems/goals.js';
import { topStressed } from '../render/stress-labels.js';
import { challengeSelectHtml } from './challenge-select.js';

// Joint-load sparkline: the run's load history as a tiny SVG.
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
    return `<div class="cc-ladder${r.stress >= 0.75 ? ' hot' : ''}"><span>${r.label}</span><b>${pct}% ${r.tc} · ${r.kn.toFixed(1)} kN</b></div>`;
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
  const grade = gradeFromGoals(goals);
  const goalLines = goals.map((g) => `<div class="cc-goal ${g.done ? 'done' : ''}"><span>${g.done ? '✓' : '○'}</span> ${g.text}</div>`).join('');
  const layered = world.layeredGoal ? `<div class="cc-row cc-layered">LAYERED GOAL: <b>${world.layeredGoal}</b></div>` : '';
  const winch = world.winchTension > 0 ? `<div class="cc-row cc-winch">WINCH TENSION <b>${world.winchTension}%</b>${world.surge ? ' · <b class="cc-surge">SURGE WARNING!</b>' : ''}</div>` : '';

  if (state.showFailureReport && (world.brokenCount || 0) > 0) {
    const lb = world.lastBreak;
    const exact = lb && lb.label
      ? `${lb.label} snapped at ${lb.kn.toFixed(0)} kN (holds ${lb.limit.toFixed(0)}) @ ${(lb.at || 0).toFixed(1)}s · ${lb.count || world.brokenCount} snapped joints`
      : 'Rig failed under load — reinforce the weak joints.';
    const j2 = world.demoExact ? `<div class="cc-row cc-exact">J2 SNAPPED: <b>${world.demoExact.j2kn.toFixed(1)} kN tension / ${world.demoExact.j2limit.toFixed(1)} kN limit</b></div>` : '';
    const peakPct = Math.min(100, Math.round((world.peakStress || 0) * 100));
    const peakRow = topStressed(world, 1)[0];
    const ladder3 = ladderRows(world, 3);
    box.innerHTML = `<div class="contract-card failure">
      <div class="cc-head"><b>WHAT HAPPENED</b><span class="cc-grade">GRADE ${grade}</span></div>
      <div class="cc-title">${exact}</div>
      ${j2}
      <div class="cc-row">Beams snapped: <b>${world.brokenCount}</b> · Goals ${done}/${goals.length} ${stars}</div>
      <div class="cc-meter"><i style="width:${peakPct}%"></i></div>
      <div class="cc-row">PEAK LOAD <b>${peakPct}%</b> · ${peakRow ? peakRow.kn.toFixed(1) : '—'} kN peak</div>
      ${sparkline(world)}
      ${ladder3 ? `<div class="cc-sub">LOAD LADDER — BREAK % PER PART</div>${ladder3}` : ''}
      ${goalLines}
      ${layered}
      <div class="cc-row">Fix Grade: <b>${grade} · +12% Margin</b> · Repair <b>-$60</b></div>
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
  const heatLabel = state.heatTier === 3 ? 'HEAT III' : state.heatTier === 2 ? 'HEAT II' : state.heatTier === 1 ? 'HEAT I' : 'HEAT —';
  const peak = world.peakStress > 0 ? Math.min(100, Math.round(world.peakStress * 100)) : 0;
  const probe = (world.loadHistory || []).length >= 2
    ? `<div class="cc-sub">FORCE PROBE — LIVE JOINT LOAD</div>${sparkline(world)}<div class="cc-row">Peak <b>${peak}%</b> · Break line <b>100%</b></div>` : '';
  box.innerHTML = `<div class="contract-card">
    <div class="cc-head"><b>STAGE ${stageNoOf(state)}/18 · ${biome.name.toUpperCase()}</b><span class="cc-stars">${stars}</span></div>
    <div class="cc-row cc-badge">${STAGE_MODES.join(' · ')} · OPEN YARD</div>
    <div class="cc-row cc-scale">48-Contract Quarry Campaign + Sandbox + Workshop</div>
    <div class="cc-row">Par <b>$${par}</b> · Budget <b>$${Math.max(0, state.budget - state.spent)}</b> left</div>
    <div class="cc-row">${heatLabel} <b>${Math.round(state.heat)}%</b> · PEAK <b>${peak}%</b> · GRAV <b>9.8 · WIND 0</b></div>
    <div class="cc-row cc-econ">REPAIR <b>-$60</b> · REBITE <b>-$60</b> · FAVOUR PERK <b>+10% Timber Hold</b></div>
    <div class="cc-row cc-sidejob">CHORE: ${biome.sideJob || 'Haul salvage · +$100'}</div>
    <div class="cc-row">Attempts <b>${state.attempts || 1}</b> · Best run <b>${state.bestRun || 0}</b></div>
    ${goalLines}
    ${layered}
    ${winch}
    ${probe}
    ${ladder2 ? `<div class="cc-sub">LOAD LADDER — BREAK %</div>${ladder2}` : ''}
    ${challengeSelectHtml(state, world)}
  </div>`;
}
