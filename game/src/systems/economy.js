// Budget, costs, rewards, and score economy.
import { partDef } from '../data/parts.js';

export function partCost(partId, effects) {
  let c = partDef(partId).cost;
  if (effects && effects.steelDiscount && partId === 'steel') c = Math.round(c * 0.8);
  if (effects && effects.boltFree && partId === 'bolt') c = 0;
  return c;
}

export function scoreForEvent(kind, value) {
  switch (kind) {
    case 'deliver': return 350;
    case 'zero-snap': return 200;
    case 'bullseye': return 500;
    case 'quake-survive': return 300;
    case 'collapse': return Math.round((value || 0) * 4);
    case 'debris': return Math.round((value || 0) * 2);
    case 'goal': return 150;
    case 'stage-clear': return 400;
    default: return 50;
  }
}

export function gradeBonus(grade) {
  if (grade === 'S') return 500;
  if (grade === 'A') return 300;
  if (grade === 'B') return 150;
  return 0;
}

export function budgetLeft(budget, spent) {
  return Math.max(0, budget - spent);
}

export function budgetPct(spent, budget) {
  if (budget <= 0) return 0;
  return Math.min(100, Math.round((spent / budget) * 100));
}
