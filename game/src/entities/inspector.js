// Chief Inspector Vance — rival inspector AI with multi-state behaviour.
// States: PATROL -> SUSPICIOUS -> INSPECTING -> STRESS_TESTING -> IMPRESSED / CONDEMNED
export const INSPECTOR_STATES = ['PATROL', 'SUSPICIOUS', 'INSPECTING', 'STRESS_TESTING', 'IMPRESSED', 'CONDEMNED'];

export function createInspector(x, y) {
  return {
    id: 'inspector',
    x, y,
    state: 'PATROL',
    stateAt: 0,
    mood: 50,
    verdict: '',
    targetNode: null,
    patrolDir: 1,
    speech: '',
    speechAt: 0,
  };
}

export function updateInspector(ins, world, now, dt) {
  const broken = world.members.filter((m) => m.broken).length;
  const maxStress = world.members.reduce((m, x) => Math.max(m, x.stress || 0), 0);
  switch (ins.state) {
    case 'PATROL':
      ins.x += ins.patrolDir * 26 * dt;
      if (ins.x > 500) ins.patrolDir = -1;
      if (ins.x < -500) ins.patrolDir = 1;
      if (maxStress > 0.55) { ins.state = 'SUSPICIOUS'; ins.stateAt = now; }
      break;
    case 'SUSPICIOUS':
      if (now - ins.stateAt > 1.2) { ins.state = 'INSPECTING'; ins.stateAt = now; }
      break;
    case 'INSPECTING':
      if (now - ins.stateAt > 2.0) { ins.state = 'STRESS_TESTING'; ins.stateAt = now; }
      break;
    case 'STRESS_TESTING':
      if (broken > 0) { ins.state = 'CONDEMNED'; ins.verdict = 'CONDEMNED'; ins.mood = 15; }
      else if (maxStress < 0.4 && now - ins.stateAt > 2.5) { ins.state = 'IMPRESSED'; ins.verdict = 'IMPRESSED'; ins.mood = 88; }
      else if (now - ins.stateAt > 4) { ins.state = 'PATROL'; ins.stateAt = now; }
      break;
    case 'IMPRESSED':
    case 'CONDEMNED':
      if (now - ins.stateAt > 5) { ins.state = 'PATROL'; ins.stateAt = now; ins.verdict = ''; }
      break;
    default:
      ins.state = 'PATROL';
      break;
  }
  return ins.state;
}

export function inspectorMood(ins) { return ins.mood; }
export function inspectorVerdict(ins) { return ins.verdict; }
