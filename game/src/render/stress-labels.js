// Load overlays: 14px+ kN badges, labelled force arrows, hover tip.
import { partDef } from '../data/parts.js';
import { PALETTE } from '../data/palette.js';
import { worldToScreen } from '../core/camera.js';

const CW = 1280;
const LABEL_FILL = 'rgba(12, 16, 26, 0.92)';

function nodePos(world, id) {
  const n = world.nodes.get(id);
  return n ? { x: n.x, y: n.y } : null;
}

export function memberKn(member) {
  const def = member.part === 'piston' ? { breakForce: 3200 } : partDef(member.part);
  return (member.stress || 0) * def.breakForce / 1000;
}

function loadSign(world, m) {
  const a = nodePos(world, m.a), b = nodePos(world, m.b);
  if (!a || !b || !m.rest) return 'T';
  return Math.hypot(b.x - a.x, b.y - a.y) >= m.rest ? 'T' : 'C';
}

function capOf(m) {
  return (m.part === 'piston' ? 3200 : partDef(m.part).breakForce) / 1000;
}

export function memberLabel(world, m) {
  const i = world.members.indexOf(m);
  const name = m.part === 'piston' ? 'Piston' : partDef(m.part).name;
  if (i >= 0) return `${name.toUpperCase()} #${i + 1}`;
  return `${name.toUpperCase()} #P${(world.pistons || []).indexOf(m) + 1}`;
}

export function topStressed(world, n) {
  const rows = [];
  const push = (m) => {
    if (m.broken || (m.stress || 0) < 0.45) return;
    const a = nodePos(world, m.a), b = nodePos(world, m.b);
    if (!a || !b) return;
    rows.push({ m, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, stress: m.stress || 0, kn: memberKn(m), cap: capOf(m), tc: loadSign(world, m), label: memberLabel(world, m) });
  };
  for (const m of world.members || []) push(m);
  for (const p of world.pistons || []) push(p);
  rows.sort((u, v) => v.stress - u.stress);
  return rows.slice(0, n || 3);
}

export function drawStressLabels(ctx, world, cam) {
  if (world.showStress === false) return;
  const rows = topStressed(world, 1);
  if (!rows.length || rows[0].stress < 0.45) return;
  const r = rows[0];
  const S = (x, y) => worldToScreen(cam, x, y, CW, 720);
  const s = S(r.x, r.y);
  const label = `${Math.round(r.stress * 100)}% ${r.tc} · ${r.kn.toFixed(1)}/${r.cap.toFixed(1)} kN`;
  ctx.save();
  ctx.font = 'bold 14px "Consolas", monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(label).width + 16;
  const edge = r.tc === 'T' ? '#6ec8e8' : r.stress >= 0.75 ? PALETTE.crimson : '#f0a830';
  const ink = r.tc === 'T' ? '#9adcf0' : r.stress >= 0.75 ? '#ff6b6b' : '#ffd166';
  ctx.fillStyle = LABEL_FILL;
  ctx.fillRect(s.x - w / 2, s.y - 11, w, 22);
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(s.x - w / 2, s.y - 11, w, 22);
  ctx.fillStyle = ink;
  ctx.fillText(label, s.x, s.y + 0.5);
  ctx.restore();
}

export function drawForceArrows(ctx, world, cam) {
  if (world.showStress === false || world.showForces === false) return;
  const rows = topStressed(world, 2);
  if (!rows.length) return;
  const S = (x, y) => worldToScreen(cam, x, y, CW, 720);
  ctx.save();
  ctx.font = 'bold 14px "Consolas", monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let ri = 0; ri < rows.length; ri++) {
    const r = rows[ri];
    const a = nodePos(world, r.m.a), b = nodePos(world, r.m.b);
    if (!a || !b) continue;
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len, dir = r.tc === 'T' ? 1 : -1;
    const color = r.tc === 'T' ? '#6ec8e8' : r.stress >= 0.75 ? '#ff6b6b' : '#f0a830';
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2.5;
    for (const [p, sgn] of [[a, -1], [b, 1]]) {
      const s0 = S(p.x + ux * sgn * dir * 10, p.y + uy * sgn * dir * 10);
      const s1 = S(p.x + ux * sgn * dir * 26, p.y + uy * sgn * dir * 26);
      ctx.beginPath(); ctx.moveTo(s0.x, s0.y); ctx.lineTo(s1.x, s1.y); ctx.stroke();
      const ang = Math.atan2(s1.y - s0.y, s1.x - s0.x);
      const hx = s1.x - 7 * Math.cos(ang), hy = s1.y - 7 * Math.sin(ang);
      ctx.beginPath();
      ctx.moveTo(s1.x, s1.y);
      ctx.lineTo(hx - 4 * Math.sin(ang), hy + 4 * Math.cos(ang));
      ctx.lineTo(hx + 4 * Math.sin(ang), hy - 4 * Math.cos(ang));
      ctx.closePath(); ctx.fill();
    }
    const na = world.nodes.get(r.m.a), nb = world.nodes.get(r.m.b);
    const verb = r.m.part === 'piston' ? 'THRUST' : (na && na.pinned) || (nb && nb.pinned) ? 'ANCHOR' : r.tc === 'T' ? 'PULL' : 'PUSH';
    const off = ri === 0 ? 34 : -38;
    const tag = S(r.x - uy * off, r.y + ux * off);
    const text = `${verb} ${r.kn.toFixed(1)} kN`;
    const w = ctx.measureText(text).width + 12;
    ctx.fillStyle = LABEL_FILL;
    ctx.fillRect(tag.x - w / 2, tag.y - 10, w, 20);
    ctx.strokeStyle = color; ctx.lineWidth = 1;
    ctx.strokeRect(tag.x - w / 2, tag.y - 10, w, 20);
    ctx.fillStyle = color;
    ctx.fillText(text, tag.x, tag.y + 0.5);
  }
  ctx.restore();
}

export function drawHoverLoad(ctx, world, cam) {
  const hm = world.hoverMember;
  if (!hm || !world.hoverXY) return;
  const kn = memberKn(hm), cap = capOf(hm);
  const s = worldToScreen(cam, world.hoverXY.x, world.hoverXY.y, CW, 720);
  const part = hm.part === 'piston' ? 'Piston' : partDef(hm.part).name;
  const cost = hm.part === 'piston' ? 120 : partDef(hm.part).cost;
  const tc = loadSign(world, hm);
  const l0 = `${part} $${cost} · ${tc} ${(hm.stress * 100).toFixed(0)}% · ${kn.toFixed(1)}/${cap.toFixed(1)} kN`;
  const l1 = hm.stress >= 0.75 ? 'SALVAGE TIP: BRACE THIS PIN — OVER HOLD'
    : hm.stress >= 0.45 ? 'RIG HINT: TENSION CABLE HERE' : 'LOAD OK';
  ctx.save();
  ctx.font = 'bold 12px "Consolas", monospace';
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  const w = Math.max(ctx.measureText(l0).width, ctx.measureText(l1).width) + 14;
  const bx = Math.min(s.x + 14, CW - w - 8), by = Math.max(s.y - 40, 8);
  ctx.fillStyle = LABEL_FILL;
  ctx.fillRect(bx, by, w, 34);
  ctx.strokeStyle = hm.stress >= 0.75 ? PALETTE.crimson : 'rgba(232, 226, 212, 0.4)';
  ctx.strokeRect(bx, by, w, 34);
  ctx.fillStyle = '#e8e2d4';
  ctx.fillText(l0, bx + 7, by + 5);
  ctx.fillStyle = hm.stress >= 0.75 ? '#ff6b6b' : '#7ec850';
  ctx.fillText(l1, bx + 7, by + 20);
  ctx.restore();
}
