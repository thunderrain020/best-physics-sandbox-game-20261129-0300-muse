// Build interaction: drag between nodes to place members; click to attach/spawn; right-click to delete.
import { addMember, findNodeNear, snapToGrid } from '../systems/constraints.js';
import { createNode } from '../entities/node.js';
import { createWheel } from '../entities/wheel.js';
import { createCharge } from '../entities/charge.js';
import { partCost } from '../systems/economy.js';
import { screenToWorld } from '../core/camera.js';
import { play } from '../core/audio.js';
import { unlockAudio } from '../core/audio.js';

// Nearest member/piston to a world point (point-to-segment distance), for the
// hover load tooltip. Returns { member, dist } or null.
function nearestMember(world, x, y) {
  let best = null, bestD = 16;
  const check = (m, a, b) => {
    if (!a || !b || m.broken) return;
    const dx = b.x - a.x, dy = b.y - a.y;
    const len2 = dx * dx + dy * dy;
    if (!len2) return;
    let t = ((x - a.x) * dx + (y - a.y) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    const px = a.x + t * dx, py = a.y + t * dy;
    const d = Math.hypot(x - px, y - py);
    if (d < bestD) { bestD = d; best = m; }
  };
  for (const m of world.members) check(m, world.nodes.get(m.a), world.nodes.get(m.b));
  for (const p of world.pistons || []) check(p, world.nodes.get(p.a), world.nodes.get(p.b));
  return best ? { member: best, dist: bestD } : null;
}

export function wireBuildInteraction(game, canvas, els, refreshUi, showToast) {
  const { state, input } = game;
  let dragStart = null;
  // Grid snap honours the toolbar toggle: off = free placement.
  const snap = (x, y) => (state.gridSnap ? snapToGrid(x, y, 20) : { x, y });

  input.onClick = (sx, sy) => {
    unlockAudio();
    const w = screenToWorld(game.world.cam, sx, sy, canvas.width, canvas.height);
    if (state.mode !== 'build') return;
    if (state.selectedTool === 'spawn' && state.selectedSpawn) {
      game.spawnPayload(state.selectedSpawn, w.x, w.y);
      play('place');
      return;
    }
    // Grab tool: throw a boulder where you click (interactive test toy).
    if (state.selectedTool === 'grab') {
      game.spawnPayload('boulder', w.x, w.y);
      play('place');
      return;
    }
    if (state.selectedTool === 'part' && state.selectedPart === 'wheel') {
      const n = findNodeNear(game.world.nodes, w.x, w.y, 40);
      if (n) { game.world.wheels.push(createWheel(n.id, n.x, n.y, 16)); play('place'); }
      return;
    }
    if (state.selectedTool === 'part' && state.selectedPart === 'charge') {
      const n = findNodeNear(game.world.nodes, w.x, w.y, 40);
      if (n) { game.world.charges.push(createCharge(n.id, n.x, n.y)); play('place'); }
      return;
    }
  };

  input.onRightClick = (sx, sy) => {
    if (state.mode !== 'build') return;
    const w = screenToWorld(game.world.cam, sx, sy, canvas.width, canvas.height);
    let best = null, bestD = 30;
    for (const m of game.world.members) {
      const a = game.world.nodes.get(m.a), b = game.world.nodes.get(m.b);
      if (!a || !b) continue;
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const d = Math.hypot(mx - w.x, my - w.y);
      if (d < bestD) { bestD = d; best = m; }
    }
    if (best) {
      const i = game.world.members.indexOf(best);
      game.world.members.splice(i, 1);
      state.spent = Math.max(0, state.spent - partCost(best.part, game.world.effects));
      play('click');
      refreshUi();
    }
  };

  canvas.addEventListener('mousedown', (e) => {
    if (state.mode !== 'build' || state.selectedTool !== 'part') return;
    const part = state.selectedPart;
    if (!part || part === 'wheel' || part === 'charge' || part === 'bolt' || part === 'counterweight') return;
    const r = canvas.getBoundingClientRect();
    const sx = (e.clientX - r.left) * (canvas.width / r.width);
    const sy = (e.clientY - r.top) * (canvas.height / r.height);
    const w = screenToWorld(game.world.cam, sx, sy, canvas.width, canvas.height);
    const s = snap(w.x, w.y);
    dragStart = { x: s.x, y: s.y, part };
    game.world.aim = { active: true, x0: s.x, y0: s.y, x1: s.x, y1: s.y };
  });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    const sx = (e.clientX - r.left) * (canvas.width / r.width);
    const sy = (e.clientY - r.top) * (canvas.height / r.height);
    const w = screenToWorld(game.world.cam, sx, sy, canvas.width, canvas.height);
    // Hover load tooltip: nearest member under the cursor.
    const hit = nearestMember(game.world, w.x, w.y);
    game.world.hoverMember = hit ? hit.member : null;
    game.world.hoverXY = hit ? { x: w.x, y: w.y } : null;
    if (!dragStart) return;
    const s = snap(w.x, w.y);
    game.world.aim = { active: true, x0: dragStart.x, y0: dragStart.y, x1: s.x, y1: s.y };
  });
  canvas.addEventListener('mouseup', (e) => {
    if (!dragStart) return;
    const r = canvas.getBoundingClientRect();
    const sx = (e.clientX - r.left) * (canvas.width / r.width);
    const sy = (e.clientY - r.top) * (canvas.height / r.height);
    const w = screenToWorld(game.world.cam, sx, sy, canvas.width, canvas.height);
    const s = snap(w.x, w.y);
    const part = dragStart.part;
    const cost = partCost(part, game.world.effects);
    if (state.spent + cost <= state.budget && Math.hypot(s.x - dragStart.x, s.y - dragStart.y) >= 40) {
      let a = findNodeNear(game.world.nodes, dragStart.x, dragStart.y, 12);
      if (!a) { a = createNode(dragStart.x, dragStart.y, {}); game.world.nodes.set(a.id, a); }
      let b = findNodeNear(game.world.nodes, s.x, s.y, 12);
      if (!b) { b = createNode(s.x, s.y, {}); game.world.nodes.set(b.id, b); }
      const m = addMember(game.world, part, a, b);
      if (m) {
        state.spent += cost;
        game.world.undoStack.push({ type: 'member', member: m, cost });
        play('place');
      }
    } else if (state.spent + cost > state.budget) {
      showToast(els, 'Over budget!');
    }
    dragStart = null;
    game.world.aim = null;
    refreshUi();
  });
}
