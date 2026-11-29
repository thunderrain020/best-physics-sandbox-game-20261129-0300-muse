// Centered pill / badge drawing helper (canvas). textBaseline middle, exact centering.
export function drawPill(ctx, x, y, w, h, text, opts) {
  const o = opts || {};
  ctx.save();
  ctx.fillStyle = o.bg || 'rgba(12,16,26,0.92)';
  ctx.strokeStyle = o.border || 'rgba(217,164,65,0.45)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = o.color || '#e8e2d4';
  ctx.font = o.font || 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2);
  ctx.restore();
  return w;
}

export function drawKeyPill(ctx, x, y, key, label, opts) {
  const o = opts || {};
  ctx.save();
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  const labelW = ctx.measureText(label).width;
  const w = 26 + 10 + labelW + 14;
  const h = 26;
  ctx.fillStyle = o.bg || 'rgba(12,16,26,0.92)';
  ctx.strokeStyle = o.border || 'rgba(217,164,65,0.45)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  // Keycap square at left edge.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.strokeStyle = 'rgba(232,226,212,0.4)';
  ctx.fillRect(x + 4, y + 4, 18, 18);
  ctx.strokeRect(x + 4, y + 4, 18, 18);
  ctx.fillStyle = '#e8e2d4';
  ctx.font = 'bold 11px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(key, x + 13, y + h / 2 + 0.5);
  // Label centered in remaining dark area.
  const innerLeft = x + 26;
  const labelCx = innerLeft + (w - (innerLeft - x)) / 2;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText(label, labelCx, y + h / 2 + 0.5);
  ctx.restore();
  return w;
}

export function pillWidth(ctx, text, font) {
  ctx.save();
  ctx.font = font || 'bold 13px "Trebuchet MS", sans-serif';
  const w = ctx.measureText(text).width + 24;
  ctx.restore();
  return w;
}

// Compact docked Force Probe (V7): the run's joint-load history as a small
// sparkline panel, bottom-left above the fix-hint pill. Only drawn when
// world.showProbe is set (quake shot).
export function drawForceProbe(ctx, world, cw, ch) {
  const hist = world.loadHistory || [];
  if (hist.length < 2) return;
  const w = 220, h = 44, x = 12, y = ch - 134;
  const max = 1.4;
  ctx.save();
  ctx.fillStyle = 'rgba(12, 16, 26, 0.92)';
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.45)';
  ctx.lineWidth = 1;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#b9b2a2';
  ctx.font = 'bold 10px Consolas, monospace';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('FORCE PROBE — JOINT LOAD', x + 8, y + 9);
  ctx.strokeStyle = '#e63946';
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  const by = y + 18 + (h - 22) - (1 / max) * (h - 22);
  ctx.moveTo(x + 6, by); ctx.lineTo(x + w - 6, by); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  hist.forEach((v, i) => {
    const px = x + 6 + (i / (hist.length - 1)) * (w - 12);
    const py = y + 18 + (h - 22) - (Math.min(v, max) / max) * (h - 22);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.stroke();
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
