// Pick-1-of-3 draft with reroll economy.
import { draftThree } from '../data/relics.js';

export function createDraft(rng, owned, rerolls) {
  return {
    options: draftThree(rng, owned),
    rerolls: rerolls || 1,
    picked: null,
    rng,
    owned,
  };
}

export function rerollDraft(draft) {
  if (draft.rerolls <= 0) return false;
  draft.rerolls--;
  draft.options = draftThree(draft.rng, draft.owned);
  return true;
}

export function pickDraft(draft, relicId) {
  const found = draft.options.find((r) => r.id === relicId);
  if (!found) return null;
  draft.picked = found;
  draft.owned.push(found.id);
  return found;
}

export function draftOptions(draft) {
  return draft.options;
}
