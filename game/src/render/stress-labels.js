// Canvas overlays: per-member load readouts + hover load tooltip.
// Badges show the live axial load in kN so the player can see exactly which
// member is about to fail, instead of guessing from colour alone.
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

// Tension (T) vs compression (C): stretched past rest length = tension,
// squeezed short of it = compression. Tinted cyan-blue vs amber-crimson.
function loadSign(world, m) {
  const a = nodePos(world, m.a), b = nodePos(world, m.b);
  if (!a || !b || !m.rest) return 'T';
  return Math.hypot(b.x - a.x, b.y - a.y) >= m.rest ? 'T' : 'C';
}

function memberCap(member) {
  const def = member.part === 'piston' ? { breakForce: 3200 } : partDef(member.part);
  return def.breakForce / 1000;
}

// ONE kN badge at most, reading actual vs break capacity so it is
// intentional telemetry, never a debug dump. Labels are on by default
// (state.showStress); X hides them.
export function drawStressLabels(ctx, world, cam) {
  if (world.showStress === false) return;
  const rows = [];
  for (const m of world.members || []) {
    if (m.broken || (m.stress || 0) < 0.45) continue;
    const a = nodePos(world, m.a), b = nodePos(world, m.b);
    if (!a || !b) continue;
    rows.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, stress: m.stress, kn: memberKn(m), cap: memberCap(m), tc: loadSign(world, m) });
  }
  for (const p of world.pistons || []) {
    if (p.broken || (p.stress || 0) < 0.45) continue;
    const a = nodePos(world, p.a), b = nodePos(world, p.b);
    if (!a || !b) continue;
    rows.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, stress: p.stress, kn: memberKn(p), cap: memberCap(p), tc: loadSign(world, p) });
  }
  rows.sort((u, v) => v.stress - u.stress);
  if (!rows.length) return;
  const shown = [rows[0]];
  ctx.save();
  ctx.font = 'bold 11px "Consolas", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const r of shown) {
    const s = worldToScreen(cam, r.x, r.y, CW, CH);
    const label = `${r.tc} ${r.kn.toFixed(1)} / ${r.cap.toFixed(1)} kN`;
    const w = ctx.measureText(label).width + 10;
    ctx.fillStyle = LABEL_FILL;
    ctx.fillRect(s.x - w / 2, s.y - 8, w, 16);
    ctx.strokeStyle = r.tc === 'T' ? '#6ec8e8' : r.stress >= 0.75 ? PALETTE.crimson : '#f0a830';
    ctx.lineWidth = 1;
    ctx.strokeRect(s.x - w / 2, s.y - 8, w, 16);
    ctx.fillStyle = r.tc === 'T' ? '#9adcf0' : r.stress >= 0.75 ? '#ff6b6b' : '#ffd166';
    ctx.fillText(label, s.x, s.y + 0.5);
  }
  ctx.restore();
}

// Hover tooltip: $cost + load vs capacity + snap indicator on the member
// under the cursor, plus a fix hint.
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
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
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
