// Load overlays.
import { partDef } from '../data/parts.js';
import { PALETTE } from '../data/palette.js';
import { worldToScreen } from '../core/camera.js';

const CW = 1280, CH = 720;
const LABEL_FILL = 'rgba(12, 16, 26, 0.88)';

function nodePos(world, id) {
  const n = world.nodes.get(id);
  return n ? { x: n.x, y: n.y } : null;
}

export function memberKn(member) {
  const def = member.part === 'piston' ? { breakForce: 3200 } : partDef(member.part);
  return (member.stress || 0) * def.breakForce / 1000;
}

// T = stretched, C = squeezed.
function loadSign(world, m) {
  const a = nodePos(world, m.a), b = nodePos(world, m.b);
  if (!a || !b || !m.rest) return 'T';
  return Math.hypot(b.x - a.x, b.y - a.y) >= m.rest ? 'T' : 'C';
}

function memberCap(member) {
  const def = member.part === 'piston' ? { breakForce: 3200 } : partDef(member.part);
  return def.breakForce / 1000;
}

// "WOOD BEAM #2": part + index, for the WHAT BROKE report.
export function memberLabel(world, m) {
  const i = world.members.indexOf(m);
  const name = m.part === 'piston' ? 'Piston' : partDef(m.part).name;
  if (i >= 0) return `${name.toUpperCase()} #${i + 1}`;
  return `${name.toUpperCase()} #P${(world.pistons || []).indexOf(m) + 1}`;
}

// Top-N stressed members (>= 45% load only).
export function topStressed(world, n) {
  const rows = [];
  const push = (m) => {
    if (m.broken || (m.stress || 0) < 0.45) return;
    const a = nodePos(world, m.a), b = nodePos(world, m.b);
    if (!a || !b) return;
    rows.push({ m, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, stress: m.stress || 0,
      kn: memberKn(m), cap: memberCap(m), tc: loadSign(world, m), label: memberLabel(world, m) });
  };
  for (const m of world.members || []) push(m);
  for (const p of world.pistons || []) push(p);
  rows.sort((u, v) => v.stress - u.stress);
  return rows.slice(0, n || 3);
}

// ONE kN badge: "113% C · 2.9/2.6 kN" (pre-snap %).
export function drawStressLabels(ctx, world, cam) {
  if (world.showStress === false) return;
  const rows = topStressed(world, 1);
  if (!rows.length || rows[0].stress < 0.45) return;
  const r = rows[0];
  const s = worldToScreen(cam, r.x, r.y, CW, CH);
  const label = `${Math.round(r.stress * 100)}% ${r.tc} · ${r.kn.toFixed(1)}/${r.cap.toFixed(1)} kN`;
  ctx.save();
  ctx.font = 'bold 11px "Consolas", monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(label).width + 10;
  ctx.fillStyle = LABEL_FILL;
  ctx.fillRect(s.x - w / 2, s.y - 8, w, 16);
  ctx.strokeStyle = r.tc === 'T' ? '#6ec8e8' : r.stress >= 0.75 ? PALETTE.crimson : '#f0a830';
  ctx.lineWidth = 1;
  ctx.strokeRect(s.x - w / 2, s.y - 8, w, 16);
  ctx.fillStyle = r.tc === 'T' ? '#9adcf0' : r.stress >= 0.75 ? '#ff6b6b' : '#ffd166';
  ctx.fillText(label, s.x, s.y + 0.5);
  ctx.restore();
}

// Force arrows, top-2: T pulls out, C pushes in. Off if !showForces.
export function drawForceArrows(ctx, world, cam) {
  if (world.showStress === false || world.showForces === false) return;
  const rows = topStressed(world, 2);
  if (!rows.length) return;
  ctx.save();
  ctx.font = 'bold 10px "Consolas", monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let ri = 0; ri < rows.length; ri++) {
    const r = rows[ri];
    const a = nodePos(world, r.m.a), b = nodePos(world, r.m.b);
    if (!a || !b) continue;
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    const ux = dx / len, uy = dy / len, dir = r.tc === 'T' ? 1 : -1;
    const color = r.tc === 'T' ? '#6ec8e8' : r.stress >= 0.75 ? '#ff6b6b' : '#f0a830';
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2;
    for (const [p, sgn] of [[a, -1], [b, 1]]) {
      const s0 = worldToScreen(cam, p.x + ux * sgn * dir * 10, p.y + uy * sgn * dir * 10, CW, CH);
      const s1 = worldToScreen(cam, p.x + ux * sgn * dir * 24, p.y + uy * sgn * dir * 24, CW, CH);
      ctx.beginPath(); ctx.moveTo(s0.x, s0.y); ctx.lineTo(s1.x, s1.y); ctx.stroke();
      const ang = Math.atan2(s1.y - s0.y, s1.x - s0.x);
      const hx = s1.x - 6 * Math.cos(ang), hy = s1.y - 6 * Math.sin(ang);
      ctx.beginPath();
      ctx.moveTo(s1.x, s1.y);
      ctx.lineTo(hx - 3 * Math.sin(ang), hy + 3 * Math.cos(ang));
      ctx.lineTo(hx + 3 * Math.sin(ang), hy - 3 * Math.cos(ang));
      ctx.closePath(); ctx.fill();
    }
    // kN tag only for #2: #1's kN is in the badge.
    if (ri === 0) continue;
    const tag = worldToScreen(cam, a.x - uy * 26, a.y + ux * 26, CW, CH);
    const text = `${r.kn.toFixed(1)} kN`;
    const w = ctx.measureText(text).width + 8;
    ctx.fillStyle = LABEL_FILL;
    ctx.fillRect(tag.x - w / 2, tag.y - 7, w, 14);
    ctx.fillStyle = color;
    ctx.fillText(text, tag.x, tag.y + 0.5);
  }
  ctx.restore();
}

// Hover tooltip.
export function drawHoverLoad(ctx, world, cam) {
  const hm = world.hoverMember;
  if (!hm || !world.hoverXY) return;
  const kn = memberKn(hm);
  const cap = memberCap(hm);
  const s = worldToScreen(cam, world.hoverXY.x, world.hoverXY.y, CW, CH);
  const part = hm.part === 'piston' ? 'Piston' : partDef(hm.part).name;
  const cost = hm.part === 'piston' ? 120 : partDef(hm.part).cost;
  const tc = loadSign(world, hm);
  const lines = [
    `${part} $${cost} · ${tc} ${(hm.stress * 100).toFixed(0)}% · ${kn.toFixed(1)}/${cap.toFixed(1)} kN`,
    hm.stress >= 0.75 ? 'SNAP RISK — ADD A TRUSS BRACE' : hm.stress >= 0.45 ? 'ADD A CABLE STAY' : 'LOAD OK',
  ];
  ctx.save();
  ctx.font = '11px "Consolas", monospace';
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  const w = Math.max(ctx.measureText(lines[0]).width, ctx.measureText(lines[1]).width) + 14;
  const bx = Math.min(s.x + 14, CW - w - 8), by = Math.max(s.y - 40, 8);
  ctx.fillStyle = LABEL_FILL;
  ctx.fillRect(bx, by, w, 34);
  ctx.strokeStyle = hm.stress >= 0.75 ? PALETTE.crimson : 'rgba(232, 226, 212, 0.4)';
  ctx.strokeRect(bx, by, w, 34);
  ctx.fillStyle = '#e8e2d4';
  ctx.fillText(lines[0], bx + 7, by + 5);
  ctx.fillStyle = hm.stress >= 0.75 ? '#ff6b6b' : '#7ec850';
  ctx.fillText(lines[1], bx + 7, by + 20);
  ctx.restore();
}
