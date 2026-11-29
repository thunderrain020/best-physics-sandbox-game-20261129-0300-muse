// Part catalog: 20+ structural parts, joints, and payloads. Cost, mass, limits.
export const PARTS = {
  timber: { name: 'Timber', cost: 40, mass: 1.0, stiffness: 0.55, breakForce: 900, minLen: 60, maxLen: 180, kind: 'beam', color: '#c68642', desc: 'Light truss beam' },
  steel: { name: 'Steel', cost: 90, mass: 2.2, stiffness: 0.9, breakForce: 2600, minLen: 60, maxLen: 220, kind: 'beam', color: '#7c8b9e', desc: 'Heavy riveted girder' },
  cable: { name: 'Cable', cost: 30, mass: 0.4, stiffness: 0.8, breakForce: 1800, minLen: 60, maxLen: 280, kind: 'cable', color: '#5a7a9a', desc: 'Tension-only wire' },
  piston: { name: 'Piston', cost: 120, mass: 1.8, stiffness: 0.95, breakForce: 3200, minLen: 70, maxLen: 200, kind: 'piston', color: '#f0a830', desc: 'Hydraulic actuator W/S' },
  spring: { name: 'Spring', cost: 70, mass: 0.9, stiffness: 0.3, breakForce: 1200, minLen: 60, maxLen: 200, kind: 'spring', color: '#7ec850', desc: 'Shock damper strut' },
  wheel: { name: 'Wheel', cost: 110, mass: 2.5, stiffness: 1.0, breakForce: 4000, minLen: 0, maxLen: 0, kind: 'wheel', color: '#3a3f48', desc: 'Motorized drive wheel A/D' },
  charge: { name: 'Charge', cost: 80, mass: 0.6, stiffness: 1.0, breakForce: 99999, minLen: 0, maxLen: 0, kind: 'charge', color: '#e63946', desc: 'Demo charge, detonate E' },
  truss: { name: 'Reinf. Truss', cost: 130, mass: 2.6, stiffness: 0.95, breakForce: 4200, minLen: 80, maxLen: 240, kind: 'beam', color: '#a88a5a', desc: 'Reinforced truss section' },
  bolt: { name: 'Anchor Bolt', cost: 25, mass: 0.3, stiffness: 1.0, breakForce: 99999, minLen: 0, maxLen: 0, kind: 'anchor', color: '#d9a441', desc: 'Pin a node to rock' },
  counterweight: { name: 'Counterweight', cost: 100, mass: 6.0, stiffness: 1.0, breakForce: 99999, minLen: 0, maxLen: 0, kind: 'weight', color: '#5a5f6a', desc: 'Heavy balance block' },
  bearing: { name: 'Roller Bearing', cost: 60, mass: 0.8, stiffness: 0.7, breakForce: 1500, minLen: 40, maxLen: 160, kind: 'beam', color: '#9ac8e8', desc: 'Low-friction roller joint' },
  shield: { name: 'Blast Shield', cost: 95, mass: 1.6, stiffness: 0.85, breakForce: 3000, minLen: 60, maxLen: 180, kind: 'beam', color: '#8a9ab0', desc: 'Blast-resistant plate' },
  bumper: { name: 'Pneumatic Bumper', cost: 75, mass: 0.7, stiffness: 0.25, breakForce: 1000, minLen: 50, maxLen: 180, kind: 'spring', color: '#e86a2a', desc: 'Bouncy air cushion' },
  clamp: { name: 'Mag-Clamp', cost: 85, mass: 1.1, stiffness: 0.9, breakForce: 2200, minLen: 50, maxLen: 150, kind: 'beam', color: '#b06a8a', desc: 'Magnetic grip joint' },
};

export const PAYLOADS = {
  boulder: { name: 'Granite Boulder', radius: 22, mass: 8, restitution: 0.25, color: '#6a5a48', desc: 'Heavy rolling rock' },
  cart: { name: 'Ore Cart', radius: 26, mass: 10, restitution: 0.15, color: '#8a6a2a', desc: '3-ton cargo cart' },
  ball: { name: 'Wrecking Ball', radius: 30, mass: 14, restitution: 0.2, color: '#3a3f48', desc: 'Heavy iron sphere' },
  barrel: { name: 'Explosive Barrel', radius: 16, mass: 3, restitution: 0.35, color: '#e63946', desc: 'Blasts on hard impact' },
  crate: { name: 'Salvage Crate', radius: 18, mass: 2, restitution: 0.3, color: '#c68642', desc: 'Light salvage box' },
  rig: { name: 'Mining Rig', radius: 24, mass: 7, restitution: 0.2, color: '#5a7a6a', desc: 'Drill rig payload' },
  balloon: { name: 'Lift Balloon', radius: 20, mass: 0.5, restitution: 0.4, color: '#e63946', desc: 'Buoyant lift balloon' },
  ram: { name: 'Battering Ram', radius: 22, mass: 16, restitution: 0.1, color: '#3a3f48', desc: 'Heavy swinging ram' },
  winch: { name: 'Winch Anchor', radius: 18, mass: 9, restitution: 0.1, color: '#d9a441', desc: 'Anchored winch block' },
  thrust: { name: 'Rocket Buggy', radius: 24, mass: 6, restitution: 0.25, color: '#e86a2a', desc: 'Thruster buggy, hold to boost' },
};

export const PART_ORDER = ['timber', 'steel', 'cable', 'piston', 'spring', 'wheel', 'charge', 'truss', 'bolt', 'counterweight', 'bearing', 'shield', 'bumper', 'clamp'];
export const PAYLOAD_ORDER = ['boulder', 'cart', 'ball', 'barrel', 'crate', 'rig', 'balloon', 'ram', 'winch', 'thrust'];

// Digit hotkeys for the primary build parts (toolbar badges + keyboard 1-9, 0).
export const PART_HOTKEYS = {
  '1': 'timber', '2': 'steel', '3': 'cable', '4': 'piston', '5': 'spring',
  '6': 'wheel', '7': 'charge', '8': 'truss', '9': 'bolt', '0': 'counterweight',
};
export const PART_KEY_FOR = {};
for (const [k, id] of Object.entries(PART_HOTKEYS)) PART_KEY_FOR[id] = k;

// Short toolbar labels (the full names live in the codex/help).
export const PART_SHORT = {
  timber: 'Timber', steel: 'Steel', cable: 'Cable', piston: 'Piston', spring: 'Spring',
  wheel: 'Wheel', charge: 'TNT', truss: 'Truss', bolt: 'Bolt', counterweight: 'Cwt',
  bearing: 'Bearing', shield: 'Shield', bumper: 'Bumper', clamp: 'Mag-Clamp',
};
export const PAYLOAD_SHORT = {
  boulder: 'Boulder', cart: 'Cart', ball: 'Ball', barrel: 'Barrel', crate: 'Crate', rig: 'Rig',
  balloon: 'Balloon', ram: 'Ram', winch: 'Winch', thrust: 'Thrust',
};

export function partDef(id) { return PARTS[id] || PARTS.timber; }
export function payloadDef(id) { return PAYLOADS[id] || PAYLOADS.boulder; }
export function unlockedParts(stageIndex) {
  const base = ['timber', 'steel', 'cable', 'piston', 'spring', 'wheel', 'charge'];
  if (stageIndex >= 1) base.push('truss', 'bolt');
  if (stageIndex >= 2) base.push('counterweight', 'bearing');
  if (stageIndex >= 3) base.push('shield', 'bumper');
  if (stageIndex >= 4) base.push('clamp');
  return base;
}
