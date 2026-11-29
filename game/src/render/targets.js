// Canvas: stage targets (hopper, demo line, beacon, depot, ledge) so the
// player can see exactly where payloads must land and what must fall.
import { worldToScreen } from '../core/camera.js';

const CW = 1280, CH = 720;

function label(ctx, text, x, y, color) {
  ctx.save();
  ctx.font = 'bold 11px "Consolas", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillStyle = color || '#ffd166';
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawTargets(ctx, world, cam) {
  // Targets live directly on the biome (hopper / demoLine / beacon / depot / ledge).
  const t = world.biome;
  if (!t) return;
  const S = (x, y) => worldToScreen(cam, x, y, CW, CH);
  ctx.save();
  // Hopper: open-top bin the catapult payload must land in.
  if (t.hopper) {
    const h = t.hopper;
    const a = S(h.x - h.w / 2, h.y - 20), b = S(h.x + h.w / 2, h.y + 30);
    ctx.fillStyle = 'rgba(217, 164, 65, 0.25)';
    ctx.fillRect(a.x, a.y, b.x - a.x, b.y - a.y);
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y); ctx.lineTo(a.x, b.y); ctx.lineTo(b.x, b.y); ctx.lineTo(b.x, a.y);
    ctx.stroke();
    label(ctx, 'HOPPER', S(h.x, h.y - 20).x, a.y - 6);
  }
  // Demo line: horizontal clearance line the viaduct must collapse below.
  // Hatched clearance zone under it so the demolition goal reads at a glance.
  if (t.demoLine) {
    const y = S(0, t.demoLine.y).y;
    const x0 = S(-320, 0).x, x1 = S(470, 0).x;
    ctx.strokeStyle = 'rgba(230, 57, 70, 0.25)';
    ctx.lineWidth = 1.5;
    for (let hx = x0; hx < x1; hx += 18) {
      ctx.beginPath(); ctx.moveTo(hx, y + 4); ctx.lineTo(hx + 12, y + 34); ctx.stroke();
    }
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.moveTo(x0, y); ctx.lineTo(x1, y);
    ctx.stroke();
    ctx.setLineDash([]);
    label(ctx, 'DEMO CLEARANCE LINE', x1 - 90, y - 8, '#ff6b6b');
  }
  // Beacon: the spire must be toppled past this point. The dashed beacon
  // line is the trial goal: keep the beacon above it for 5.0 s.
  if (t.beacon) {
    const p = S(t.beacon.x, t.beacon.y);
    const lx0 = S(-260, 0).x, lx1 = S(260, 0).x;
    ctx.strokeStyle = '#7ec850';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.moveTo(lx0, p.y); ctx.lineTo(lx1, p.y); ctx.stroke();
    ctx.setLineDash([]);
    label(ctx, 'BEACON LINE — KEEP ABOVE 5.0s', p.x, p.y - 22, '#7ec850');
    ctx.beginPath(); ctx.arc(p.x, p.y, 14, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#7ec850';
    ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill();
  }
  // Depot: safe drop zone for payloads.
  if (t.depot) {
    const d = t.depot;
    const a = S(d.x - d.w / 2, d.y - 12), b = S(d.x + d.w / 2, d.y);
    ctx.strokeStyle = '#7ec850';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y);
    ctx.setLineDash([]);
    label(ctx, 'DEPOT', S(d.x, d.y).x, a.y - 4, '#7ec850');
  }
  // Ledge: the far perch for the faultline run.
  if (t.ledge) {
    const p = S(t.ledge.x, t.ledge.y);
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(p.x - 30, p.y); ctx.lineTo(p.x + 30, p.y); ctx.stroke();
    label(ctx, 'LEDGE', p.x, p.y - 8);
  }
  ctx.restore();
}
