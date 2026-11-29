// Character rendering: Foreman Hollis avatar + Inspector Vance with mood bars.
export function drawCharacters(ctx, world, view) {
  const { cam, cw, ch } = view;
  const f = world.foreman;
  if (f) {
    const sx = (f.x - cam.x) * cam.zoom + cw / 2;
    const sy = (f.y - cam.y) * cam.zoom + ch / 2;
    drawForeman(ctx, sx, sy, f, view);
  }
  const ins = world.inspector;
  if (ins) {
    const sx = (ins.x - cam.x) * cam.zoom + cw / 2;
    const sy = (ins.y - cam.y) * cam.zoom + ch / 2;
    drawInspector(ctx, sx, sy, ins, view);
  }
}

function drawForeman(ctx, x, y, f, view) {
  ctx.save();
  ctx.translate(x, y);
  // Body: cedar jacket + hardhat.
  ctx.fillStyle = '#c68642';
  ctx.fillRect(-9, -8, 18, 16);
  ctx.fillStyle = '#f0a830';
  ctx.beginPath(); ctx.arc(0, -14, 9, Math.PI, 0); ctx.fill();
  ctx.fillRect(-11, -14, 22, 3);
  ctx.fillStyle = '#2a2e36';
  ctx.beginPath(); ctx.arc(-3, -12, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(4, -12, 1.5, 0, Math.PI * 2); ctx.fill();
  // Legs.
  ctx.strokeStyle = '#3a3f48';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-4, 8); ctx.lineTo(-5, 18); ctx.moveTo(4, 8); ctx.lineTo(5, 18); ctx.stroke();
  ctx.restore();
  // Speech bubble.
  const speech = f.speech;
  if (speech) {
    ctx.save();
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    const w = ctx.measureText(speech).width + 18;
    ctx.fillStyle = 'rgba(12,16,26,0.92)';
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 1.5;
    roundRect(ctx, x - w / 2, y - 58, w, 26, 8);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8e2d4';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(speech, x, y - 44);
    ctx.restore();
  }
}

function drawInspector(ctx, x, y, ins, view) {
  ctx.save();
  ctx.translate(x, y);
  // Body: crimson coat + clipboard.
  ctx.fillStyle = '#e63946';
  ctx.fillRect(-9, -8, 18, 16);
  ctx.fillStyle = '#2a2e36';
  ctx.beginPath(); ctx.arc(0, -13, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8e2d4';
  ctx.fillRect(-8, -20, 16, 4);
  ctx.fillStyle = '#f2e8d5';
  ctx.fillRect(8, -4, 10, 13);
  ctx.restore();
  // Mood bar.
  const w = 44;
  ctx.save();
  ctx.fillStyle = 'rgba(12,16,26,0.9)';
  ctx.fillRect(x - w / 2, y - 38, w, 7);
  ctx.fillStyle = ins.mood > 60 ? '#7ec850' : ins.mood > 30 ? '#f0a830' : '#e63946';
  ctx.fillRect(x - w / 2 + 1, y - 37, (w - 2) * (ins.mood / 100), 5);
  ctx.fillStyle = '#e8e2d4';
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(ins.state, x, y - 46);
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
