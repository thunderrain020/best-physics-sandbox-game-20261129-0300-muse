// Industrial-geological quarry blueprint palette. One cohesive theme.
// Each zone now carries its own atmosphere so the 4 shots read as four
// different times of day: golden-hour gorge, dusk spire, bright-day
// catapult quarry, night/foundry viaduct demo (V5 H2H: "flat brown").
export const PALETTE = {
  skyTop: '#c07a3a',
  skyBottom: '#f2c078',
  skyHorizon: '#e8b878',
  ink: '#e8e2d4',
  inkDim: '#b9b2a2',
  cedar: '#c68642',
  cedarDark: '#8a5a28',
  cedarLight: '#e0aa6a',
  steel: '#7c8b9e',
  steelDark: '#4a5568',
  steelLight: '#a8b8cc',
  amber: '#f0a830',
  amberDark: '#b97a14',
  cyan: '#22d3ee',
  magenta: '#e879f9',
  crimson: '#e63946',
  crimsonDark: '#9e1f2a',
  brass: '#d9a441',
  brassDark: '#8a6a24',
  parchment: '#f2e8d5',
  good: '#7ec850',
  goodDark: '#4a8a2a',
  hazard: '#f0a830',
  water: '#3a6a8a',
  rockA: '#5a4a3a',
  rockB: '#4a3f33',
  rockC: '#6a5a48',
  grass: '#6a8a4a',
  gravel: '#8a8074',
  magma: '#e86a2a',
  ice: '#9ac8e8',
};

// skyKind drives the backdrop: 'golden' warm low sun, 'dusk' violet haze,
// 'day' crisp blue with a hard sun disc, 'night' dark foundry + stars.
export const ZONE_PALETTES = [
  { name: 'Slate Quarry', sky: ['#46606e', '#8fb4bd'], rock: '#6a7a82', accent: '#6ec8e8', skyKind: 'dusk', glow: 'rgba(110, 200, 232, 0.35)' },
  { name: 'Basalt Caldera', sky: ['#46406a', '#c07868'], rock: '#6a5a6a', accent: '#e86a2a', skyKind: 'dusk', glow: 'rgba(232, 138, 90, 0.35)' },
  { name: 'Alpine Granite Quarry', sky: ['#6a9ac8', '#d8ecf8'], rock: '#9a948a', accent: '#7ec850', skyKind: 'day', glow: 'rgba(255, 244, 200, 0.5)' },
  { name: 'Ironstone Viaduct', sky: ['#141c2e', '#4a3a52'], rock: '#5a5148', accent: '#e63946', skyKind: 'night', glow: 'rgba(232, 106, 42, 0.4)' },
  { name: 'Basalt Overhang', sky: ['#4a6a96', '#8ab8d8'], rock: '#5a6a7a', accent: '#9ac8e8', skyKind: 'day', glow: 'rgba(200, 230, 255, 0.4)' },
  { name: 'Faultline Finale', sky: ['#9a5a38', '#e89a5a'], rock: '#9a6a4a', accent: '#e63946', skyKind: 'dusk', glow: 'rgba(232, 154, 90, 0.38)' },
];

export function zonePalette(i) {
  return ZONE_PALETTES[i % ZONE_PALETTES.length];
}
