// Seismic tremor: travelling sinusoidal ground-acceleration wave.
export function createTremor() {
  return { active: false, amp: 0, phase: 0, duration: 0, elapsed: 0, magnitude: 6 };
}

export function triggerTremor(tremor, magnitude, duration) {
  tremor.active = true;
  tremor.magnitude = magnitude || 6;
  tremor.amp = (magnitude || 6) / 6;
  tremor.duration = duration || 6;
  tremor.elapsed = 0;
  tremor.phase = Math.random() * Math.PI * 2;
}

export function updateTremor(tremor, dt) {
  if (!tremor.active) return false;
  tremor.elapsed += dt;
  tremor.phase += dt * 2.2;
  if (tremor.elapsed >= tremor.duration) {
    tremor.active = false;
    tremor.amp = 0;
    return false;
  }
  return true;
}

export function tremorOffset(tremor, x, t) {
  if (!tremor.active) return 0;
  return Math.sin(x * 0.012 + t * 9 + tremor.phase) * tremor.amp * 7;
}

export function tremorProgress(tremor) {
  if (!tremor.active) return 0;
  return Math.min(1, tremor.elapsed / tremor.duration);
}
