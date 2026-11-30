// Canvas overlays: per-member load readouts on the Stress view.
// Top stressed members get one high-contrast 15px badge each at midpoint:
// `TIMBER #5 · 88% T · 99/112 kN` — realistic kN scale, never tiny readouts.
// Shown only when the Stress/Force view is on (state.showStress); the live
// canvas stays clean otherwise.
import { worldToScreen } from '../core/camera.js';
import { memberLabel } from '../systems/stress.js';

const CW = 1280, CH = 720;
const LABEL_FILL = 'rgba(12, 16, 26, 0.92)';

export function drawStressLabels(ctx, world, view) {
  const { cam, state } = view;
  if (!state || state.showStress === false) return;
  const rows = [];
  for (const m of world.members || []) {
    if (m.broken || (m.stress || 0) < 0.45) continue;
    const a = world.nodes.get(m.a), b = world.nodes.get(m.b);
    if (!a || !b) continue;
    rows.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, stress: m.stress, label: memberLabel(m) });
  }
  for (const p of world.pistons || []) {
    if (p.broken || (p.stress || 0) < 0.45) continue;
    const a = world.nodes.get(p.a), b = world.nodes.get(p.b);
    if (!a || !b) continue;
    const fake = { part: 'piston', id: p.id, stress: p.stress, breakForce: 3200 };
    rows.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, stress: p.stress, label: memberLabel(fake) });
  }
  rows.sort((u, v) => v.stress - u.stress);
  ctx.save();
  ctx.font = 'bold 15px "Consolas", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < rows.slice(0, 4).length; i++) {
    const r = rows[i];
    const s = worldToScreen(cam, r.x, r.y, CW, CH);
    // Stagger alternate labels so neighbours never stack on each other.
    s.y += (i % 2 === 0 ? -15 : 15);
    const w = ctx.measureText(r.label).width + 16;
    const hot = r.stress >= 0.75;
    ctx.fillStyle = LABEL_FILL;
    ctx.fillRect(s.x - w / 2, s.y - 12, w, 24);
    ctx.strokeStyle = hot ? '#e63946' : '#f0a830';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(s.x - w / 2, s.y - 12, w, 24);
    ctx.fillStyle = hot ? '#ff6b6b' : '#ffd166';
    ctx.fillText(r.label, s.x, s.y + 0.5);
  }
  ctx.restore();
}
