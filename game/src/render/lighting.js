// Lighting: radial glows, contact shadows, tremor shake, vignette.
export function drawLighting(ctx, world, view) {
  const { cw, ch } = view;
  // Vignette.
  const v = ctx.createRadialGradient(cw / 2, ch / 2, ch * 0.45, cw / 2, ch / 2, ch * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.16)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, cw, ch);
}

export function shakeOffset(world, time) {
  if (!world.tremor || !world.tremor.active) return { x: 0, y: 0 };
  const amp = world.tremor.amp * 6;
  return {
    x: Math.sin(time * 31) * amp,
    y: Math.cos(time * 27) * amp * 0.6,
  };
}

export function drawContactShadows(ctx, world, view) {
  const { cam, cw, ch } = view;
  for (const p of world.payloads) {
    const sx = (p.x - cam.x) * cam.zoom + cw / 2;
    const gy = 560;
    const sy = (gy - cam.y) * cam.zoom + ch / 2;
    const h = Math.max(0, Math.min(1, 1 - (gy - p.y) / 260));
    if (h <= 0) continue;
    ctx.save();
    ctx.globalAlpha = 0.3 * h;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(sx, sy, p.radius * cam.zoom * (0.7 + h * 0.3), 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
