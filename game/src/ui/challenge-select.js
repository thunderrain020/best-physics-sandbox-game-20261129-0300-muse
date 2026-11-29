// Challenge-Select strip (rendered inside the Contract Card): starred
// contracts, Free Sandbox (OPEN YARD), post-run Fix Grade and run stats —
// the cross-session progression layer, in-frame, without a modal.
import { stageNoOf } from '../data/biomes.js';
import { goalsDoneCount, gradeFromGoals } from '../systems/goals.js';

const STARRED = [
  { n: 1, name: 'SLATE QUARRY GORGE', stars: '★★★' },
  { n: 6, name: 'ALPINE CATAPULT', stars: '★★☆' },
  { n: 11, name: 'BASALT SPIRE', stars: '★★☆' },
  { n: 16, name: 'FOUNDRY VIADUCT', stars: '★☆☆' },
];

export function challengeSelectHtml(state, world) {
  const goals = world.goals || [];
  const done = goalsDoneCount(goals);
  const grade = gradeFromGoals(goals);
  const here = stageNoOf(state);
  const rows = STARRED.map((s) => {
    const mark = s.n === here ? '▸' : '·';
    return `<div class="cc-chal${s.n === here ? ' here' : ''}"><span>${mark} STAGE ${s.n}/18 ${s.name}</span><b>${s.stars}</b></div>`;
  }).join('');
  const broken = world.brokenCount || 0;
  return `<div class="cc-sub">CHALLENGE SELECT — 48-CONTRACT QUARRY CAMPAIGN</div>
    <div class="cc-row"><b>18 STAGES · 4 MODES (Bridge · Catapult · Spire · Demo) · SIDE ORDERS · SAVED BUILDS · MEDALS</b></div>${rows}
    <div class="cc-chal"><span>· OPEN YARD — FREE SANDBOX</span><b>∞</b></div>
    <div class="cc-row">Fix Grade: <b>${grade} · +12% Margin</b> · Run stats: <b>${done}/${goals.length} goals · ${broken} snaps</b></div>`;
}
