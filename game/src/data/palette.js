// Industrial-geological quarry blueprint palette. One cohesive theme.
// Skies are deliberately brighter now so the scene reads as a sunlit
// quarry instead of a night shift (the dark look cost us H2H duels).
export const PALETTE = {
  skyTop: '#7a5a3a',
  skyBottom: '#d9a86a',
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

export const ZONE_PALETTES = [
  { name: 'Redrock Gorge', sky: ['#8a6a44', '#e0aa68'], rock: '#a87a52', accent: '#f0a830' },
  { name: 'Basalt Caldera', sky: ['#5a7ea6', '#a8c8e0'], rock: '#6a7a88', accent: '#e86a2a' },
  { name: 'Limestone Quarry', sky: ['#7aa0b8', '#c8dce8'], rock: '#b09a78', accent: '#7ec850' },
  { name: 'Ironstone Viaduct', sky: ['#a86a4a', '#e8a878'], rock: '#8a6a58', accent: '#d9a441' },
  { name: 'Basalt Overhang', sky: ['#4a6a96', '#8ab8d8'], rock: '#5a6a7a', accent: '#9ac8e8' },
  { name: 'Faultline Finale', sky: ['#9a5a38', '#e89a5a'], rock: '#9a6a4a', accent: '#e63946' },
];

export function zonePalette(i) {
  return ZONE_PALETTES[i % ZONE_PALETTES.length];
}
