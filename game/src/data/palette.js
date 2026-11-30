// Industrial-geological quarry blueprint palette. One cohesive theme.
export const PALETTE = {
  skyTop: '#141923',
  skyBottom: '#222b3a',
  skyHorizon: '#2e3a4e',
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
  { name: 'Redrock Gorge', sky: ['#1a1410', '#2e2418'], rock: '#8a5a3a', accent: '#f0a830' },
  { name: 'Basalt Caldera', sky: ['#101418', '#1e262e'], rock: '#4a4f55', accent: '#e86a2a' },
  { name: 'Limestone Quarry', sky: ['#141a1e', '#26333a'], rock: '#9a8a72', accent: '#7ec850' },
  { name: 'Ironstone Viaduct', sky: ['#16121c', '#2a2233'], rock: '#6a5568', accent: '#d9a441' },
  { name: 'Basalt Overhang', sky: ['#0e1218', '#1c2430'], rock: '#3a4550', accent: '#9ac8e8' },
  { name: 'Faultline Finale', sky: ['#1c1010', '#331a14'], rock: '#7a4a38', accent: '#e63946' },
];

export function zonePalette(i) {
  return ZONE_PALETTES[i % ZONE_PALETTES.length];
}
