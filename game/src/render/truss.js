// Truss / member rendering: textured beams, cables, pistons, springs, stress heat.
import { partDef } from '../data/parts.js';
import { stressColor } from '../systems/stress.js';

function toScreen(cam, x, y, cw, ch) {
  return { x: (x - cam.x) * cam.zoom + cw / 2, y: (y - cam.y) * cam.zoom + ch / 2 };
}

export function drawMembers(ctx, world, view) {
  const { cam, cw, ch } = view;
  for (const m of world.members) {
    if (m.broken) continue;
    const a = world.nodes.get(m.a), b = world.nodes.get(m.b);
    if (!a || !b) continue;
    const sa = toScreen(cam, a.x, a.y, cw, ch);
    const sb = toScreen(cam, b.x, b.y, cw, ch);
    const def = partDef(m.part);
    drawMemberShape(ctx, m, sa, sb, def, view);
  }
  for (const p of world.pistons) {
    if (p.broken) continue;
    const a = world.nodes.get(p.a), b = world.nodes.get(p.b);
    if (!a || !b) continue;
    const sa = toScreen(cam, a.x, a.y, cw, ch);
    const sb = toScreen(cam, b.x, b.y, cw, ch);
    drawPistonShape(ctx, p, sa, sb, view);
  }
  // Nodes.
  for (const n of world.nodes.values()) {
    if (n.broken || n.pinned) continue;
    const s = toScreen(cam, n.x, n.y, cw, ch);
    ctx.fillStyle = '#e8e2d4';
    ctx.beginPath(); ctx.arc(s.x, s.y, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a6a24'; ctx.lineWidth = 1.5; ctx.stroke();
  }
}

function drawMemberShape(ctx, m, a, b, def, view) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const ang = Math.atan2(dy, dx);
  const width = m.part === 'steel' ? 7 : m.part === 'truss' ? 8 : m.part === 'cable' ? 2.5 : 5;
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(ang);
  if (m.kind === 'cable') {
    if (m.slack) {
      // Slack catenary curve.
      ctx.strokeStyle = def.color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(len / 2, 16, len, 0);
      ctx.stroke();
    } else {
      ctx.strokeStyle = def.color;
      ctx.lineWidth = width;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.stroke();
      // Braided cable highlight.
      ctx.strokeStyle = 'rgba(220, 235, 245, 0.55)';
      ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(0, -0.9); ctx.lineTo(len, -0.9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0.9); ctx.lineTo(len, 0.9); ctx.stroke();
      // Taut tension glow.
      const tg = Math.min(1, (m.stress || 0) * 1.2);
      ctx.strokeStyle = `rgba(255, 220, 130, ${0.25 + tg * 0.55})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.stroke();
    }
  } else if (m.kind === 'spring') {
    ctx.strokeStyle = def.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    const coils = 6;
    ctx.moveTo(0, 0);
    for (let i = 1; i <= coils; i++) {
      ctx.lineTo((len * i) / coils, i % 2 === 0 ? -6 : 6);
    }
    ctx.lineTo(len, 0);
    ctx.stroke();
  } else {
    // Beam.
    ctx.fillStyle = def.color;
    ctx.fillRect(0, -width / 2, len, width);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, width / 2 - 1.5, len, 1.5);
    if (m.part === 'steel' || m.part === 'truss') {
      ctx.fillStyle = 'rgba(255,255,255,0.32)';
      ctx.fillRect(0, -width / 2, len, 1.5);
      // I-beam web.
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(0, -0.75, len, 1.5);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(0, width / 2 - 3, len, 1.5);
      // Rivets + I-beam flange end-plates.
      ctx.fillStyle = '#3a4550';
      ctx.fillRect(0, -width / 2 - 1, 3, width + 2);
      ctx.fillRect(len - 3, -width / 2 - 1, 3, width + 2);
      ctx.fillStyle = '#3a4550';
      for (let d = 10; d < len - 6; d += 26) {
        ctx.beginPath(); ctx.arc(d, 0, 1.6, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // Timber grain, knots, end-bolt plates.
      ctx.fillStyle = 'rgba(255, 210, 140, 0.35)';
      ctx.fillRect(0, -width / 2, len, 1.5);
      ctx.strokeStyle = 'rgba(90,50,20,0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(4, -1.5); ctx.lineTo(len - 4, -1.5);
      ctx.moveTo(4, 0); ctx.lineTo(len - 4, 0);
      ctx.moveTo(4, 1.5); ctx.lineTo(len - 4, 1.5);
      ctx.stroke();
      ctx.fillStyle = 'rgba(70,38,14,0.55)';
      for (const kx of [len / 3, (len * 2) / 3]) {
        ctx.beginPath(); ctx.ellipse(kx, 0, 2.5, 1.6, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#5a3a1a';
      ctx.fillRect(1, -width / 2, 4, width);
      ctx.fillRect(len - 5, -width / 2, 4, width);
    }
  }
  ctx.restore();

  // Stress heat overlay. Members at >= 0.9 pulse crimson pre-snap so the
  // failure reads before it happens, not only after.
  const sc = stressColor(m.stress || 0);
  if (sc) {
    const pulse = (m.stress || 0) >= 0.9 ? 0.6 + 0.4 * Math.sin((view.time || 0) * 8) : 1;
    if ((m.stress || 0) >= 0.75) {
      ctx.save();
      ctx.globalAlpha = sc.alpha * 0.35 * pulse;
      ctx.strokeStyle = sc.color;
      ctx.lineWidth = width + 9;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = sc.alpha;
    ctx.strokeStyle = sc.color;
    ctx.lineWidth = width + 3;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.restore();
  }
}

function drawPistonShape(ctx, p, a, b, view) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const ang = Math.atan2(dy, dx);
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(ang);
  // Hazard cylinder + rod.
  ctx.fillStyle = '#f0a830';
  ctx.fillRect(0, -5, len * 0.45, 10);
  ctx.fillStyle = '#1a1408';
  for (let d = 4; d < len * 0.45 - 4; d += 12) {
    ctx.fillRect(d, -5, 5, 10);
  }
  ctx.fillStyle = '#c8d4e4';
  ctx.fillRect(len * 0.45, -3, len * 0.55, 6);
  ctx.restore();
  const sc = stressColor(p.stress || 0);
  if (sc) {
    ctx.save();
    ctx.globalAlpha = sc.alpha;
    ctx.strokeStyle = sc.color;
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.restore();
  }
}
