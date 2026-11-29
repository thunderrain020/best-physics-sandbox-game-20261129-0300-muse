// World props per biome: storytelling clutter that makes each canyon feel built.
export const PROP_KINDS = {
  lantern: { w: 14, h: 22, color: '#f0a830' },
  crate: { w: 34, h: 34, color: '#8a6a42' },
  keg: { w: 22, h: 28, color: '#6a4a2a' },
  pennant: { w: 10, h: 30, color: '#e63946' },
  tripod: { w: 26, h: 34, color: '#9a8a6a' },
  sleeper: { w: 44, h: 10, color: '#5a4632' },
  scaffold: { w: 40, h: 60, color: '#7c6a4a' },
  hook: { w: 12, h: 26, color: '#7c8b9e' },
  barrel: { w: 20, h: 26, color: '#4a5a6a' },
  sign: { w: 46, h: 26, color: '#d9a441' },
  mesa: { w: 220, h: 120, color: '#3a2f26' },
  cactus: { w: 18, h: 40, color: '#4a7a3a' },
  // Quarry machinery: winch derrick, ore hopper, warning beacon — the
  // mining identity that separates CragRig from a generic bridge game.
  derrick: { w: 64, h: 110, color: '#7c6a4a' },
  hopper: { w: 76, h: 54, color: '#8a6a42' },
  beacon: { w: 16, h: 48, color: '#e63946' },
};

export function propsForBiome(zone, rng) {
  const list = [];
  const n = 26;
  for (let i = 0; i < n; i++) {
    const kinds = ['lantern', 'crate', 'keg', 'pennant', 'tripod', 'sleeper', 'scaffold', 'barrel', 'sign'];
    const kind = kinds[Math.floor(rng.next() * kinds.length)];
    list.push({
      kind,
      x: -700 + rng.next() * 1900,
      y: 0,
      s: 0.8 + rng.next() * 0.5,
      seed: rng.next(),
      layer: rng.next() < 0.4 ? 'back' : 'front',
    });
  }
  for (let i = 0; i < 5; i++) {
    list.push({ kind: 'mesa', x: -600 + i * 420 + rng.next() * 120, y: 0, s: 0.8 + rng.next() * 0.6, seed: rng.next(), layer: 'far' });
  }
  // Fixed quarry machinery so every stage reads as a working mine:
  // winch derricks behind the build, ore hopper on the far bank, warning
  // beacons flanking the span. Deterministic positions, not random.
  list.push({ kind: 'derrick', x: -420, y: 0, s: 1.0, seed: 0.3, layer: 'back' });
  list.push({ kind: 'derrick', x: 720, y: 0, s: 0.85, seed: 0.7, layer: 'back' });
  list.push({ kind: 'hopper', x: 780, y: 0, s: 1.0, seed: 0.5, layer: 'front' });
  list.push({ kind: 'beacon', x: -300, y: 0, s: 1.0, seed: 0.2, layer: 'front' });
  list.push({ kind: 'beacon', x: 420, y: 0, s: 1.0, seed: 0.8, layer: 'front' });
  return list;
}

export function propDef(kind) {
  return PROP_KINDS[kind] || PROP_KINDS.crate;
}
