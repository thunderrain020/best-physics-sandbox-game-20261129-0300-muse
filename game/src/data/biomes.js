// 6 canyon biomes / engineering contracts + freeplay. Terrain is a heightmap:
// segments of {x0, x1, y} plateaus and slopes; gaps are canyon voids.
// Coordinates: world pixels, y grows downward. Ground y ~ 560 at the floor.
export const BIOMES = [
  {
    id: 'gorge', name: 'Gorge Span', short: 'S1', zone: 0,
    blurb: 'Carry a 3-ton Ore Cart across a 420 px canyon gap into the East Depot.',
    budget: 1100, goldBudget: 1100,
    goals: ['Cart reaches East Depot', 'Spend <= $1,100', '0 broken beams'],
    terrain: [
      { x0: -800, x1: 20, y: 560, slope: 0 }, { x0: 440, x1: 1400, y: 560, slope: 0 },
    ],
    anchors: [{ x: -40, y: 560 }, { x: 500, y: 560 }, { x: -120, y: 560 }, { x: 580, y: 560 }],
    depot: { x: 620, y: 560, w: 120 },
    starter: 'bridge',
    par: 1100,
  },
  {
    id: 'spire', name: 'Seismic Spire', short: 'S2', zone: 1,
    blurb: 'Build a tower to the 280 px altitude beacon and survive a 6 s Magnitude-6 tremor.',
    budget: 1300, goldBudget: 1300,
    goals: ['Tower reaches beacon', 'Survive 6 s tremor', 'Stay above beacon line'],
    terrain: [
      { x0: -800, x1: 500, y: 600, slope: 0 },
      { x0: 500, x1: 620, y: 600, slope: -40 },
      { x0: 620, x1: 1400, y: 560, slope: 0 },
    ],
    anchors: [{ x: -80, y: 600 }, { x: 80, y: 600 }, { x: -160, y: 600 }, { x: 160, y: 600 }],
    beacon: { x: 0, y: 320 },
    starter: 'tower',
    par: 1300,
  },
  {
    id: 'catapult', name: 'Quarry Catapult', short: 'S3', zone: 2,
    blurb: 'Hurl a Granite Boulder 550 px downrange into the Quarry Hopper.',
    budget: 1000, goldBudget: 1000,
    goals: ['Boulder lands in hopper', 'Range >= 550 px', 'Launcher survives'],
    terrain: [
      { x0: -800, x1: 300, y: 580, slope: 0 },
      { x0: 300, x1: 480, y: 580, slope: 60 },
      { x0: 480, x1: 640, y: 640, slope: 0 },
      { x0: 640, x1: 760, y: 640, slope: -60 },
      { x0: 760, x1: 1400, y: 580, slope: 0 },
    ],
    anchors: [{ x: -200, y: 580 }, { x: -120, y: 580 }, { x: -40, y: 580 }],
    hopper: { x: 560, y: 640, w: 110 },
    starter: 'catapult',
    par: 1000,
  },
  {
    id: 'viaduct', name: 'Viaduct Demo', short: 'S4', zone: 3,
    blurb: 'Collapse 85% of a condemned viaduct below the demo line with 4 charges.',
    budget: 900, goldBudget: 900,
    goals: ['85% girders below line', 'Use <= 4 charges', 'No stray debris past fence'],
    terrain: [
      { x0: -800, x1: -300, y: 540, slope: 0 },
      { x0: -300, x1: -240, y: 540, slope: 60 },
      { x0: -240, x1: 450, y: 600, slope: 0 },
      { x0: 450, x1: 510, y: 600, slope: -60 },
      { x0: 510, x1: 1400, y: 540, slope: 0 },
    ],
    anchors: [{ x: -300, y: 600 }, { x: 300, y: 600 }],
    demoLine: { y: 420 },
    starter: 'viaduct',
    par: 900,
  },
  {
    id: 'overhang', name: 'Basalt Overhang', short: 'S5', zone: 4,
    blurb: 'Cantilever a cliff crane and haul cargo over magma-vent gusts.',
    budget: 1400, goldBudget: 1400,
    goals: ['Cargo hauled to ledge', 'Crane holds 10 s', '0 broken beams'],
    terrain: [
      { x0: -800, x1: -100, y: 540, slope: 0 }, { x0: -100, x1: 0, y: 540, slope: -60 },
      { x0: 500, x1: 600, y: 480, slope: 0 }, { x0: 600, x1: 1400, y: 480, slope: 0 },
    ],
    anchors: [{ x: -80, y: 540 }, { x: -160, y: 540 }, { x: 520, y: 480 }],
    ledge: { x: 560, y: 480, w: 100 },
    starter: 'crane',
    par: 1400,
  },
  {
    id: 'faultline', name: 'Faultline Finale', short: 'S6', zone: 5,
    blurb: 'Dual-span mega-crossing under Magnitude-7 aftershocks and rockslides.',
    budget: 1800, goldBudget: 1800,
    goals: ['Both carts cross', 'Survive 3 aftershocks', '0 broken beams'],
    terrain: [
      { x0: -800, x1: -260, y: 560, slope: 0 }, { x0: -260, x1: -160, y: 560, slope: -40 },
      { x0: 140, x1: 240, y: 520, slope: 40 }, { x0: 240, x1: 560, y: 560, slope: 0 },
      { x0: 560, x1: 660, y: 560, slope: -40 }, { x0: 960, x1: 1060, y: 520, slope: 40 },
      { x0: 1060, x1: 1800, y: 560, slope: 0 },
    ],
    anchors: [{ x: -240, y: 540 }, { x: 220, y: 540 }, { x: 580, y: 540 }, { x: 1040, y: 540 }],
    depot: { x: 1200, y: 560, w: 120 },
    starter: 'bridge',
    par: 1800,
  },
];

export const FREEPLAY = {
  id: 'freeplay', name: 'Open Quarry Freeplay', short: 'FP', zone: 2,
  blurb: 'Unlimited budget, full part palette, live payload spawners, manual Quake and Detonate.',
  budget: 999999, goldBudget: 999999,
  goals: ['Build anything', 'Break something spectacular', 'Survive a quake'],
  terrain: [{ x0: -1200, x1: 1800, y: 580, slope: 0 }],
  anchors: [{ x: -200, y: 580 }, { x: 0, y: 580 }, { x: 200, y: 580 }],
  starter: 'none',
  par: 999999,
};

export function biomeAt(i) {
  if (i < 0) return BIOMES[0];
  if (i >= BIOMES.length) return FREEPLAY;
  return BIOMES[i];
}

export function groundHeight(biome, x) {
  for (const s of biome.terrain) {
    if (x >= s.x0 && x <= s.x1) {
      const t = (x - s.x0) / Math.max(1, s.x1 - s.x0);
      return s.y + s.slope * t;
    }
  }
  return 2000;
}

export function isGap(biome, x) {
  return groundHeight(biome, x) > 1500;
}
