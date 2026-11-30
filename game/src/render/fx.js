// Particles & effects: sparks, splinters, dust plumes, shockwave rings, callouts.
export function createFx() {
  return { particles: [], rings: [], callouts: [], snaps: [] };
}

export function spawnSparks(fx, x, y, n, color) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 60 + Math.random() * 260;
    fx.particles.push({
      kind: 'spark', x, y,
      vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60,
      life: 0.4 + Math.random() * 0.4, age: 0,
      color: color || '#f0a830', size: 2 + Math.random() * 2,
    });
  }
}

export function spawnSplinters(fx, x, y, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 40 + Math.random() * 160;
    fx.particles.push({
      kind: 'splinter', x, y,
      vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40,
      life: 0.6 + Math.random() * 0.6, age: 0,
      color: '#c68642', size: 3 + Math.random() * 3, rot: Math.random() * 6,
    });
  }
}

export function spawnDust(fx, x, y, n) {
  for (let i = 0; i < n; i++) {
    fx.particles.push({
      kind: 'dust', x: x + (Math.random() - 0.5) * 40, y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 40,
      life: 0.8 + Math.random() * 0.8, age: 0,
      color: '#b9b2a2', size: 4 + Math.random() * 6,
    });
  }
}

export function spawnRing(fx, x, y, color) {
  fx.rings.push({ x, y, r: 8, maxR: 190, life: 0.6, age: 0, color: color || '#f0a830' });
}

// FIX #3: snap flash — a crisp white-hot starburst pinned to the exact joint
// that broke, so the failing member is readable mid-collapse at a glance.
export function spawnSnapFlash(fx, x, y) {
  fx.snaps.push({ x, y, life: 1.1, age: 0 });
}

export function spawnCallout(fx, x, y, text, color) {
  fx.callouts.push({ x, y, text, color: color || '#f0a830', life: 1.6, age: 0 });
}

export function updateFx(fx, dt) {
  for (const p of fx.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 300 * dt;
    if (p.kind === 'splinter') p.rot += dt * 6;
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
  for (const s of fx.snaps) s.age += dt;
  fx.snaps = fx.snaps.filter((s) => s.age < s.life);
}

export function drawFx(ctx, fx, view) {
  const { cam, cw, ch } = view;
  const toS = (x, y) => ({ x: (x - cam.x) * cam.zoom + cw / 2, y: (y - cam.y) * cam.zoom + ch / 2 });
  for (const p of fx.particles) {
    const s = toS(p.x, p.y);
    const a = 1 - p.age / p.life;
    ctx.save();
    ctx.globalAlpha = Math.max(0, a);
    if (p.kind === 'dust') {
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, p.size * (1 + p.age), 0, Math.PI * 2); ctx.fill();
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
  for (const s of fx.snaps) {
    const p = toS(s.x, s.y);
    const t = 1 - s.age / s.life;
    const R = (14 + (1 - t) * 46) * cam.zoom;
    ctx.save();
    ctx.globalAlpha = Math.max(0, t);
    // White-hot core + crimson ring + 8-ray starburst at the snap point.
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath(); ctx.arc(p.x, p.y, 7 * cam.zoom, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffd23e';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(p.x + Math.cos(a) * R * 0.55, p.y + Math.sin(a) * R * 0.55);
      ctx.lineTo(p.x + Math.cos(a) * R * 1.25, p.y + Math.sin(a) * R * 1.25);
      ctx.stroke();
    }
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
