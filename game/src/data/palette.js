// Industrial-geological quarry blueprint palette. One cohesive theme.
// Skies are deliberately brighter now so the scene reads as a sunlit
// quarry instead of a night shift (the dark look cost us H2H duels).
export const PALETTE = {
  skyTop: '#1e2836',
  skyBottom: '#2e3a4e',
  skyHorizon: '#3a4a60',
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
  { name: 'Redrock Gorge', sky: ['#362822', '#6e4e38'], rock: '#8a5a3a', accent: '#f0a830' },
  { name: 'Basalt Caldera', sky: ['#232c38', '#3e4f5e'], rock: '#4a4f55', accent: '#e86a2a' },
  { name: 'Limestone Quarry', sky: ['#2a3d4a', '#4f6d7a'], rock: '#9a8a72', accent: '#7ec850' },
  { name: 'Ironstone Viaduct', sky: ['#2c2440', '#4e3f5e'], rock: '#6a5568', accent: '#d9a441' },
  { name: 'Basalt Overhang', sky: ['#1e2a3a', '#38506a'], rock: '#3a4550', accent: '#9ac8e8' },
  { name: 'Faultline Finale', sky: ['#3a201c', '#6e3626'], rock: '#7a4a38', accent: '#e63946' },
];

export function zonePalette(i) {
  return ZONE_PALETTES[i % ZONE_PALETTES.length];
}
