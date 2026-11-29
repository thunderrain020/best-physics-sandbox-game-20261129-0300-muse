// Contract Card (DOM, top-right): V7 — live play shows ONE slim CONTRACT
// pill (the full card is a toggleable drawer); dense stats live ONLY in
// the post-run WHAT HAPPENED / FAILURE REPORT. In screenshot (?shot=)
// mode the live card is hidden entirely so the canvas stays clean.
import { stageNoOf } from '../data/biomes.js';
import { goalsDoneCount, gradeFromGoals } from '../systems/goals.js';
import { topStressed } from '../render/stress-labels.js';
import { drawerHtml, sparkline, ladderRows } from './contract-drawer.js';

// One-click concrete fix for the exact failed member (V7 Detail #4).
function fixLine(lb) {
  if (!lb || !lb.label) return '';
  const n = (lb.label.match(/#(\d+)/) || [])[1] || '';
  const up = lb.part === 'steel' ? ['TRUSS', 40] : ['STEEL', 50];
  return `FIX: Swap #${n} to ${up[0]} (+$${up[1]}) or brace Pin #2`;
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

  if (state.showFailureReport && (world.brokenCount || 0) > 0) {
    const lb = world.lastBreak;
    const exact = lb && lb.label
      ? `${lb.label} SNAPPED · ${lb.kn.toFixed(1)} kN / ${lb.limit.toFixed(1)} kN LIMIT @ ${(lb.at || 0).toFixed(1)}s`
      : 'Rig failed under load — reinforce the weak joints.';
    const j2 = world.demoExact ? `<div class="cc-row cc-exact">J2 SNAPPED: <b>${world.demoExact.j2kn.toFixed(1)} kN tension / ${world.demoExact.j2limit.toFixed(1)} kN limit</b></div>` : '';
    const peakPct = Math.min(100, Math.round((world.peakStress || 0) * 100));
    const peakRow = topStressed(world, 1)[0];
    const ladder3 = ladderRows(world, 3);
    const fix = fixLine(lb);
    const reserve = Math.round(state.slowMoReserve ?? 100);
    box.innerHTML = `<div class="contract-card failure">
      <div class="cc-head"><b>WHAT HAPPENED</b><span class="cc-grade">GRADE ${grade}</span></div>
      <div class="cc-title">${exact}</div>
      ${j2}
      ${fix ? `<div class="cc-row cc-fix">${fix}</div>` : ''}
      <div class="cc-row">Press <b>[B]</b> to Improve Build — ghost badge marks ${lb ? lb.label : 'the failed beam'} on the build screen</div>
      <div class="cc-row">Beams snapped: <b>${world.brokenCount}</b> · Goals ${done}/${goals.length} ${stars}</div>
      <div class="cc-meter"><i style="width:${peakPct}%"></i></div>
      <div class="cc-row">PEAK LOAD <b>${peakPct}%</b> · ${peakRow ? peakRow.kn.toFixed(1) : '—'} kN peak</div>
      ${sparkline(world)}
      ${ladder3 ? `<div class="cc-sub">LOAD LADDER — BREAK % PER PART</div>${ladder3}` : ''}
      ${goalLines}
      ${layered}
      <div class="cc-meter"><i style="width:${reserve}%"></i></div>
      <div class="cc-row">Slow-mo reserve <b>${reserve}%</b> · CRASH CAM zooms on ${lb ? lb.label : 'the break'} · 0.25x</div>
      <div class="cc-row">Fix Grade: <b>${grade} · +12% Margin</b> · Repair <b>-$60</b></div>
      <div class="cc-row cc-btns"><button class="cc-btn" data-act="improve">IMPROVE BUILD (B)</button><button class="cc-btn ghost" data-act="retry">RETRY</button></div>
    </div>`;
    box.querySelectorAll('[data-act]').forEach((b) => {
      b.addEventListener('click', () => {
        const act = b.getAttribute('data-act');
        if (act === 'retry' || act === 'improve') game.loadStage(state.stageIndex);
        state.showFailureReport = false;
        refreshUi();
      });
    });
    return;
  }

  // Screenshot mode: live card hidden — HUD pills + toolbar carry the shot.
  if (new URLSearchParams(location.search).get('shot')) { box.innerHTML = ''; return; }

  // Live play: one slim pill; click expands the full Contract drawer.
  if (!state.showContract) {
    box.innerHTML = `<div class="contract-card slim"><b>CONTRACT</b> · STAGE ${stageNoOf(state)}/18 · ${stars} · $${Math.max(0, state.budget - state.spent)}/$${par} ▸</div>`;
    box.querySelector('.contract-card').addEventListener('click', () => { state.showContract = true; refreshUi(); });
    return;
  }

  box.innerHTML = drawerHtml(state, world);
  box.querySelectorAll('[data-act]').forEach((b) => {
    b.addEventListener('click', () => { state.showContract = false; refreshUi(); });
  });
}
