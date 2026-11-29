// Named characters with portraits, roles, and callouts.
export const CHARACTERS = {
  hollis: {
    id: 'hollis', name: 'Foreman Hollis', role: 'Quarry Chief Engineer',
    color: '#f0a830', initials: 'FH',
    lines: ['Truss it up, chief.', 'Mind the load path!', 'That span will hold. Probably.'],
  },
  vance: {
    id: 'vance', name: 'Chief Inspector Vance', role: 'Rival Inspector',
    color: '#e63946', initials: 'CV',
    lines: ['I will find the weak joint.', 'Impressive. For now.', 'That beam is condemned.'],
  },
  maya: {
    id: 'maya', name: 'Blaster Maya', role: 'Demolitions Expert',
    color: '#e86a2a', initials: 'BM',
    lines: ['Charges set. Stand clear!', 'Beautiful collapse.', 'Fire in the hole!'],
  },
  pete: {
    id: 'pete', name: 'Pete the Ore Hauler', role: 'Cart Driver',
    color: '#7ec850', initials: 'PH',
    lines: ['Cart is loaded, boss.', 'Easy does it over the gap.', 'That was a smooth ride!'],
  },
};

export function characterById(id) { return CHARACTERS[id] || CHARACTERS.hollis; }
export function characterLine(id, rng) {
  const c = characterById(id);
  const i = rng ? Math.floor(rng.next() * c.lines.length) : 0;
  return c.lines[i];
}
