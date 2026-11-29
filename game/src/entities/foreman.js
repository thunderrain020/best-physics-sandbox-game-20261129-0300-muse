// Foreman Hollis — the moving playable engineer avatar (WASD walk + inspect).
export function createForeman(x, y) {
  return {
    id: 'foreman',
    x, y, px: x, py: y,
    vx: 0, vy: 0,
    facing: 1,
    walkSpeed: 170,
    hat: 'hardhat',
    goggles: false,
    skin: 'cedar',
    speech: '',
    speechAt: 0,
    inspecting: null,
  };
}

export function moveForeman(f, dir, dt, groundY) {
  f.vx = dir * f.walkSpeed;
  f.x += f.vx * dt;
  if (dir !== 0) f.facing = dir > 0 ? 1 : -1;
  const gy = groundY(f.x);
  if (gy < 1500) {
    f.y = gy - 14;
    f.vy = 0;
  }
  f.px = f.x; f.py = f.y;
}

export function sayForeman(f, text, now) {
  f.speech = text;
  f.speechAt = now;
}

export function foremanSpeech(f, now) {
  if (!f.speech) return '';
  if (now - f.speechAt > 4) return '';
  return f.speech;
}
