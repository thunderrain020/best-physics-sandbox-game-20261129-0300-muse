// Stage Roadmap strip: S1..S6 + Finale, stars per stage, current highlight.
import { BIOMES } from '../data/biomes.js';

export function roadmapHtml(state, stars) {
  const items = BIOMES.map((b, i) => {
    const s = (stars && stars[i]) || 0;
    const cur = i === state.stageIndex;
    const starStr = '★'.repeat(s) + '☆'.repeat(Math.max(0, 3 - s));
    return `<span class="pill" style="${cur ? 'border-color:#f0a830;background:rgba(240,168,48,0.18);' : ''}">${b.short} ${b.name} <span class="num">${starStr}</span></span>`;
  });
  items.push(`<span class="pill">FP Freeplay</span>`);
  return items.join('');
}

export function stageStars(state) {
  return state.stageStars || {};
}

export function setStageStars(state, index, stars) {
  if (!state.stageStars) state.stageStars = {};
  state.stageStars[index] = Math.max(state.stageStars[index] || 0, stars);
}
