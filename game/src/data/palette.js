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
  { name: 'Redrock Gorge', sky: ['#c07a3a', '#f2c078'], rock: '#a87a52', accent: '#f0a830', skyKind: 'golden', glow: 'rgba(255, 214, 120, 0.42)' },
  { name: 'Basalt Caldera', sky: ['#5a4a72', '#e88a5a'], rock: '#7a5a6a', accent: '#e86a2a', skyKind: 'dusk', glow: 'rgba(232, 138, 90, 0.35)' },
  { name: 'Limestone Quarry', sky: ['#5a9ac8', '#c8e8f8'], rock: '#b09a78', accent: '#7ec850', skyKind: 'day', glow: 'rgba(255, 244, 200, 0.5)' },
  { name: 'Ironstone Viaduct', sky: ['#141c2e', '#4a3a52'], rock: '#6a5a48', accent: '#e63946', skyKind: 'night', glow: 'rgba(232, 106, 42, 0.4)' },
  { name: 'Basalt Overhang', sky: ['#4a6a96', '#8ab8d8'], rock: '#5a6a7a', accent: '#9ac8e8', skyKind: 'day', glow: 'rgba(200, 230, 255, 0.4)' },
  { name: 'Faultline Finale', sky: ['#9a5a38', '#e89a5a'], rock: '#9a6a4a', accent: '#e63946', skyKind: 'dusk', glow: 'rgba(232, 154, 90, 0.38)' },
];

export function zonePalette(i) {
  return ZONE_PALETTES[i % ZONE_PALETTES.length];
}
