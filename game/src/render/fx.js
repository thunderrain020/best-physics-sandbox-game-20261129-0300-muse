// Particles & effects: sparks, splinters, dust, smoke, debris, rings.
export function createFx() {
  return { particles: [], rings: [], callouts: [] };
}

export function spawnSparks(fx, x, y, n, color) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = 60 + Math.random() * 260;
    fx.particles.push({ kind: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60,
      life: 0.4 + Math.random() * 0.4, age: 0, color: color || '#f0a830', size: 2 + Math.random() * 2 });
  }
}

export function spawnSplinters(fx, x, y, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = 40 + Math.random() * 160;
    fx.particles.push({ kind: 'splinter', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40,
      life: 0.6 + Math.random() * 0.6, age: 0, color: '#c68642', size: 3 + Math.random() * 3, rot: Math.random() * 6 });
  }
}

export function spawnDust(fx, x, y, n) {
  for (let i = 0; i < n; i++) {
    fx.particles.push({ kind: 'dust', x: x + (Math.random() - 0.5) * 40, y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 40,
      life: 0.8 + Math.random() * 0.8, age: 0, color: '#b9b2a2', size: 4 + Math.random() * 6 });
  }
}

export function spawnRing(fx, x, y, color) {
  fx.rings.push({ x, y, r: 8, maxR: 190, life: 0.6, age: 0, color: color || '#f0a830' });
}

export function spawnFire(fx, x, y, n) {
  for (let i = 0; i < n; i++) {
    fx.particles.push({ kind: 'fire', x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 12,
      vx: (Math.random() - 0.5) * 30, vy: -60 - Math.random() * 120,
      life: 0.5 + Math.random() * 0.5, age: 0, color: Math.random() < 0.5 ? '#e86a2a' : '#ffd23e', size: 5 + Math.random() * 6 });
  }
}

// One blast: fire + sparks + dust + shockwave ring.
export function spawnBlast(fx, x, y) {
  spawnFire(fx, x, y, 12);
  spawnSparks(fx, x, y, 16, '#ffd23e');
  spawnDust(fx, x, y, 10);
  spawnRing(fx, x, y, '#e86a2a');
}

export function spawnSmokeTrail(fx, x, y, n) {
  for (let i = 0; i < n; i++) {
    fx.particles.push({ kind: 'smoke', x: x + (Math.random() - 0.5) * 50, y: y + (Math.random() - 0.5) * 16,
      vx: (Math.random() - 0.5) * 24, vy: -30 - Math.random() * 50,
      life: 1.4 + Math.random(), age: 0, color: '#8a8a86', size: 8 + Math.random() * 10 });
  }
}

export function spawnThrust(fx, x, y, n) {
  spawnFire(fx, x, y, n || 8);
  spawnSmokeTrail(fx, x - 10, y, Math.ceil((n || 8) / 2));
  spawnSparks(fx, x, y, 6, '#ffd23e');
}

// Textured debris: heavy angular wreckage, spins as it flies.
export function spawnDebris(fx, x, y, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = 50 + Math.random() * 200;
    fx.particles.push({ kind: 'chunk', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80,
      life: 0.8 + Math.random() * 0.7, age: 0,
      color: Math.random() < 0.5 ? '#6a5a48' : '#c68642', size: 5 + Math.random() * 6, rot: Math.random() * 6 });
  }
}

export function spawnCallout(fx, x, y, text, color) {
  // Max ONE callout at once (V5: overlapping CRACK/BOOM read as clutter).
  if (fx.callouts.length >= 1) fx.callouts.shift();
  fx.callouts.push({ x, y, text, color: color || '#f0a830', life: 1.6, age: 0 });
}

export function updateFx(fx, dt) {
  for (const p of fx.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 300 * dt;
    if (p.kind === 'splinter' || p.kind === 'chunk') p.rot += dt * 6;
  }
  fx.particles = fx.particles.filter((p) => p.age < p.life);
  for (const r of fx.rings) {
    r.age += dt;
    r.r = 8 + (r.maxR - 8) * (r.age / r.life);
  }
  fx.rings = fx.rings.filter((r) => r.age < r.life);
  for (const c of fx.callouts) {
    c.age += dt;
    c.y -= 34 * dt;
  }
  fx.callouts = fx.callouts.filter((c) => c.age < c.life);
}

export function drawFx(ctx, fx, view) {
  const { cam, cw, ch } = view;
  const toS = (x, y) => ({ x: (x - cam.x) * cam.zoom + cw / 2, y: (y - cam.y) * cam.zoom + ch / 2 });
  for (const p of fx.particles) {
    const s = toS(p.x, p.y);
    const a = 1 - p.age / p.life;
    ctx.save();
    ctx.globalAlpha = Math.max(0, a);
    if (p.kind === 'smoke') {
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, p.size * (1 + p.age * 0.8), 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'chunk') {
      ctx.fillStyle = p.color;
      ctx.translate(s.x, s.y); ctx.rotate(p.rot);
      ctx.fillRect(-p.size, -p.size / 2, p.size * 2, p.size);
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1.5;
      ctx.strokeRect(-p.size, -p.size / 2, p.size * 2, p.size);
    } else if (p.kind === 'dust') {
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, p.size * (1 + p.age), 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'fire') {
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, Math.max(0.5, p.size * (1 - p.age / p.life)), 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'splinter') {
      ctx.fillStyle = p.color;
      ctx.translate(s.x, s.y);
      ctx.rotate(p.rot);
      ctx.fillRect(-p.size, -p.size / 3, p.size * 2, p.size / 1.5);
    } else {
      ctx.fillStyle = p.color;
      ctx.fillRect(s.x - p.size / 2, s.y - p.size / 2, p.size, p.size);
    }
    ctx.restore();
  }
  for (const r of fx.rings) {
    const s = toS(r.x, r.y);
    const a = 1 - r.age / r.life;
    ctx.save();
    ctx.globalAlpha = Math.max(0, a) * 0.8;
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(s.x, s.y, r.r * cam.zoom, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  for (const c of fx.callouts) {
    const s = toS(c.x, c.y);
    const a = 1 - c.age / c.life;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, a * 2));
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.strokeStyle = 'rgba(0,0,0,0.7)';
    ctx.lineWidth = 4;
    ctx.strokeText(c.text, s.x, s.y);
    ctx.fillStyle = c.color;
    ctx.fillText(c.text, s.x, s.y);
    ctx.restore();
  }
}
