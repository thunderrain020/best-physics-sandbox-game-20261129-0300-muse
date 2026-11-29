// Set definitions live in relics.js; this module is the set-bonus resolver.
import { SETS, relicById, setBonusCount, setBonusText } from './relics.js';

export function activeSetBonuses(relicIds) {
  const out = [];
  for (const setId of Object.keys(SETS)) {
    const count = setBonusCount(relicIds, setId);
    if (count >= 2) {
      out.push({ setId, name: SETS[setId].name, count, text: setBonusText(setId, count) });
    }
  }
  return out;
}

export function combinedEffects(relicIds) {
  const eff = { steelBreak: 1, timberBreak: 1, allBreak: 1, wheelTorque: 1, blastRadius: 1, boulderRange: 1, springDamp: 1, pistonSpeed: 1, debrisScore: 1 };
  for (const id of relicIds) {
    const r = relicById(id);
    if (!r || !r.effect) continue;
    for (const k of Object.keys(r.effect)) {
      if (typeof r.effect[k] === 'number' && typeof eff[k] === 'number') eff[k] *= r.effect[k];
      else eff[k] = r.effect[k];
    }
  }
  // 3-piece set bonuses
  for (const setId of Object.keys(SETS)) {
    const count = setBonusCount(relicIds, setId);
    if (count >= 3) {
      if (setId === 'ironworks') eff.allBreak *= 1.15;
      if (setId === 'seismic') eff.pistonSpeed *= 1.4;
      if (setId === 'blaster') eff.blastRadius *= 1.3;
    } else if (count >= 2) {
      if (setId === 'ironworks') eff.steelBreak *= 1.25;
      if (setId === 'blaster') eff.blastRadius *= 1.3;
    }
  }
  return eff;
}

export function setColor(setId) {
  return (SETS[setId] && SETS[setId].color) || '#d9a441';
}

export function setName(setId) {
  return (SETS[setId] && SETS[setId].name) || setId;
}
