// 18 perks & relics in 3 named sets. 2+ piece set bonuses.
export const SETS = {
  ironworks: { name: 'Ironworks Guild', color: '#d9a441', bonus2: 'Steel +25% breakForce', bonus3: 'Steel -20% cost' },
  seismic: { name: 'Seismic Rig', color: '#e86a2a', bonus2: 'Tremor damage -30%', bonus3: 'Pistons +40% force' },
  blaster: { name: 'Quarry Blaster', color: '#e63946', bonus2: 'Charges +30% blast radius', bonus3: 'Boulders +20% mass' },
};

export const RELICS = [
  { id: 'rivet-master', name: 'Rivet Master', set: 'ironworks', rarity: 'Common', desc: 'Steel joints +10% breakForce', effect: { steelBreak: 1.10 } },
  { id: 'truss-song', name: 'Truss Song', set: 'ironworks', rarity: 'Common', desc: 'Timber +15% breakForce', effect: { timberBreak: 1.15 } },
  { id: 'brass-plumb', name: 'Brass Plumb', set: 'ironworks', rarity: 'Rare', desc: 'Grid snap tolerance +50%', effect: { snap: 1.5 } },
  { id: 'forge-heart', name: 'Forge Heart', set: 'ironworks', rarity: 'Rare', desc: 'Wheels +25% torque', effect: { wheelTorque: 1.25 } },
  { id: 'guild-seal', name: 'Guild Seal', set: 'ironworks', rarity: 'Mythic', desc: 'All members +15% breakForce', effect: { allBreak: 1.15 } },
  { id: 'iron-anchor', name: 'Iron Anchor', set: 'ironworks', rarity: 'Common', desc: 'Anchor bolts free', effect: { boltFree: true } },
  { id: 'tremor-sense', name: 'Tremor Sense', set: 'seismic', rarity: 'Common', desc: 'Quake warning +1 s', effect: { quakeWarn: 1 } },
  { id: 'damp-field', name: 'Damp Field', set: 'seismic', rarity: 'Common', desc: 'Springs +30% damping', effect: { springDamp: 1.3 } },
  { id: 'fault-line', name: 'Fault Line', set: 'seismic', rarity: 'Rare', desc: 'Pistons react 2x faster', effect: { pistonSpeed: 2 } },
  { id: 'bedrock-pact', name: 'Bedrock Pact', set: 'seismic', rarity: 'Rare', desc: 'Anchors never slip in quakes', effect: { anchorLock: true } },
  { id: 'seismic-crown', name: 'Seismic Crown', set: 'seismic', rarity: 'Mythic', desc: 'Tremors charge your Heat meter', effect: { quakeHeat: true } },
  { id: 'aftershock', name: 'Aftershock', set: 'seismic', rarity: 'Common', desc: 'Survive one extra aftershock', effect: { extraShock: 1 } },
  { id: 'powder-keg', name: 'Powder Keg', set: 'blaster', rarity: 'Common', desc: 'Charges +15% blast radius', effect: { blastRadius: 1.15 } },
  { id: 'dead-eye', name: 'Dead Eye', set: 'blaster', rarity: 'Common', desc: 'Boulders fly 10% farther', effect: { boulderRange: 1.1 } },
  { id: 'fuse-master', name: 'Fuse Master', set: 'blaster', rarity: 'Rare', desc: 'Detonate costs nothing', effect: { freeDetonate: true } },
  { id: 'shock-ring', name: 'Shock Ring', set: 'blaster', rarity: 'Rare', desc: 'Blasts push payloads +25%', effect: { blastPush: 1.25 } },
  { id: 'big-bang', name: 'Big Bang', set: 'blaster', rarity: 'Mythic', desc: 'One free mega-charge per run', effect: { megaCharge: true } },
  { id: 'rubble-king', name: 'Rubble King', set: 'blaster', rarity: 'Common', desc: 'Debris scores +50%', effect: { debrisScore: 1.5 } },
];

export function relicById(id) { return RELICS.find((r) => r.id === id) || null; }

export function setBonusCount(relics, setId) {
  return relics.filter((r) => relicById(r) && relicById(r).set === setId).length;
}

export function setBonusText(setId, count) {
  const s = SETS[setId];
  if (!s) return '';
  if (count >= 3) return s.bonus3;
  if (count >= 2) return s.bonus2;
  return '';
}

export function draftThree(rng, owned) {
  const pool = RELICS.filter((r) => !owned.includes(r.id));
  const picks = [];
  const bag = [...pool];
  while (picks.length < 3 && bag.length > 0) {
    const i = Math.floor(rng.next() * bag.length);
    picks.push(bag.splice(i, 1)[0]);
  }
  return picks;
}
