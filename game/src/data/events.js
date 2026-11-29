// 3 named events & boss structures with escalating Heat tiers.
export const EVENTS = [
  {
    id: 'condemned-viaduct', name: 'The Condemned Viaduct', stage: 3,
    desc: 'A condemned multi-span viaduct stands over the pit. Bring it down clean.',
    heat: [20, 45, 70],
  },
  {
    id: 'faultline-leviathan', name: 'Faultline Leviathan Tremor', stage: 5,
    desc: 'A Magnitude-7 leviathan tremor rolls through the faultline. Hold the line.',
    heat: [30, 60, 90],
  },
  {
    id: 'wrecking-siege', name: "Chief Inspector's Wrecking Siege", stage: 4,
    desc: 'Chief Inspector Vance sends wrecking balls to test your crane. Prove it holds.',
    heat: [25, 55, 85],
  },
];

export function eventForStage(stageIndex) {
  return EVENTS.find((e) => e.stage === stageIndex) || null;
}

export function eventById(id) {
  return EVENTS.find((e) => e.id === id) || null;
}

export function heatTierFor(heat) {
  if (heat >= 66) return 3;
  if (heat >= 33) return 2;
  if (heat > 0) return 1;
  return 0;
}
