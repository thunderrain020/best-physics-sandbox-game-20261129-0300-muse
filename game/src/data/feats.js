// 18 feats / achievements. Each has an id, name, and check description.
export const FEATS = [
  { id: 'first-span', name: 'First Span', desc: 'Complete Gorge Span once' },
  { id: 'zero-snap', name: 'Zero-Snap', desc: 'Finish a stage with 0 broken beams' },
  { id: 'thrifty', name: 'Thrifty Engineer', desc: 'Finish a stage under 60% of budget' },
  { id: 'quake-proof', name: 'Quake-Proof', desc: 'Survive a Magnitude-6 tremor' },
  { id: 'long-shot', name: 'Long Shot', desc: 'Hurl a boulder 700 px or more' },
  { id: 'demolitionist', name: 'Demolitionist', desc: 'Collapse 95% of a viaduct' },
  { id: 'gold-rush', name: 'Gold Rush', desc: 'Earn Gold on any stage' },
  { id: 'perfectionist', name: 'Perfectionist', desc: 'Earn S grade on any stage' },
  { id: 'relic-hoarder', name: 'Relic Hoarder', desc: 'Hold 6 relics at once' },
  { id: 'set-master', name: 'Set Master', desc: 'Complete a 3-piece set bonus' },
  { id: 'mythic-pull', name: 'Mythic Pull', desc: 'Draft a Mythic relic' },
  { id: 'endless-10', name: 'Endless 10', desc: 'Survive 10 waves in Endless Mode' },
  { id: 'speed-run', name: 'Speed Run', desc: 'Finish a stage in under 60 s' },
  { id: 'cantilever', name: 'Cantilever King', desc: 'Hold a 300 px overhang' },
  { id: 'chain-reaction', name: 'Chain Reaction', desc: 'Break 10 members in one blast' },
  { id: 'inspector-pleased', name: 'Inspector Pleased', desc: 'Get IMPRESSED from Chief Inspector Vance' },
  { id: 'all-stages', name: 'All Stages', desc: 'Clear all 6 canyon biomes' },
  { id: 'grand-master', name: 'Grand Master', desc: 'Earn S grade on all 6 stages' },
];

export function featById(id) { return FEATS.find((f) => f.id === id) || null; }
export function featName(id) { const f = featById(id); return f ? f.name : id; }
