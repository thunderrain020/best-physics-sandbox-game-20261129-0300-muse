// Contract Card (DOM, top-right below the HUD): the stage contract with
// chores, live star rating and par budget — plus the compact post-run
// "WHAT BROKE" failure report in demo / failure mode. Proves the campaign,
// contracts and fix loop in-frame instead of pure sim telemetry.
import { partDef } from '../data/parts.js';
import { goalsDoneCount, gradeFromGoals } from '../systems/goals.js';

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

  if (state.showFailureReport && (world.brokenCount || 0) > 0) {
    const lb = world.lastBreak;
    const brokenPart = lb ? (lb.part === 'piston' ? 'Piston' : partDef(lb.part).name) : 'Timber Beam';
    const knLine = lb ? `${lb.kn.toFixed(1)} kN on ${lb.limit.toFixed(1)} kN limit` : 'over limit';
    box.innerHTML = `<div class="contract-card failure">
      <div class="cc-head"><b>WHAT BROKE</b><span class="cc-grade">GRADE ${gradeFromGoals(goals)}</span></div>
      <div class="cc-title">${brokenPart.toUpperCase()} · ${knLine}</div>
      <div class="cc-row">Beams snapped: <b>${world.brokenCount}</b> · Goals ${done}/${goals.length} ${stars}</div>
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

  box.innerHTML = `<div class="contract-card">
    <div class="cc-head"><b>STAGE ${stageNo} · ${biome.name.toUpperCase()}</b><span class="cc-stars">${stars}</span></div>
    <div class="cc-row">Par <b>$${par}</b> · Budget <b>$${Math.max(0, state.budget - state.spent)}</b> left</div>
    ${goalLines}
  </div>`;
}
