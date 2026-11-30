// Deterministic screenshot modes (?shot=cover|catapult|quake|demo).
// The priced build toolbar stays in frame in every shot (DOM, never collapsed);
// the cover stages construction in progress (fresh member + live preview).
import { setMode, addScore, setHeat } from '../core/state.js';
import { stepWorld } from '../systems/physics.js';
import { evaluateGoals } from '../systems/goals.js';
import { recordFirstSnap, memberLabel, memberLoadKn } from '../systems/stress.js';
import { spawnCallout, spawnDust, spawnSparks, spawnSplinters, spawnRing } from '../render/fx.js';
import { addMember, findNodeNear } from '../systems/constraints.js';
import { createNode } from '../entities/node.js';
import { createCharge } from '../entities/charge.js';

// Break members near the impact, sag the deck, name the snap (TIMBER #7 SNAP! 142 kN).
function stageCollapse(world, x, y, radius) {
  const r = radius || 45;
  let best = null, bestD = 1e9;
  for (const m of world.members) {
    if (m.broken) continue;
    const a = world.nodes.get(m.a), b = world.nodes.get(m.b);
    if (!a || !b) continue;
    const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
    const d = Math.hypot(cx - x, cy - y);
    if (d < bestD) { bestD = d; best = m; }
  }
  let px = x, py = y;
  if (best) {
    const a = world.nodes.get(best.a), b = world.nodes.get(best.b);
    px = (a.x + b.x) / 2; py = (a.y + b.y) / 2;
  }
  for (const m of world.members) {
    if (m.broken) continue;
    const a = world.nodes.get(m.a), b = world.nodes.get(m.b);
    if (!a || !b) continue;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    if (Math.hypot(mx - px, my - py) < r) { m.broken = true; world.brokenCount += 1; }
  }
  for (const n of world.nodes.values()) {
    if (n.pinned || n.broken) continue;
    const d = Math.hypot(n.x - px, n.y - py);
    if (d < 90) { const sag = 30 * (1 - d / 90); n.y += sag; n.py += sag; }
  }
  for (const m of world.members) {
    if (m.broken) continue;
    const a = world.nodes.get(m.a), b = world.nodes.get(m.b);
    if (!a || !b) continue;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    if (Math.hypot(mx - px, my - py) < 150) m.stress = Math.max(m.stress || 0, 0.88);
  }
  if (best && best.broken) {
    best.stress = 1.5;
    recordFirstSnap(world, best);
    // One snap callout only: skip if the sim already named one nearby.
    const clash = world.fx.callouts.some((c) => Math.hypot(c.x - px, c.y - py) < 350);
    if (!clash) spawnCallout(world.fx, px, py - 24, `${memberLabel(best, world)} SNAP! ${memberLoadKn(best)} kN`, '#e63946');
  }
  return { x: px, y: py };
}

export function setupShotMode(game, els, state, showTitleScreen, refreshUi) {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  const stage = (index, part, spent) => {
    game.loadStage(index);
    state.selectedPart = part; state.selectedTool = 'part'; state.selectedSpawn = null;
    state.spent = spent;
  };
  if (shot === 'cover') {
    stage(0, 'timber', 640);
    game.quake(6, 6);
    game.world.tremor.phase = 1.2;
    const cart = game.spawnPayload('cart', -120, 530);
    cart.px = cart.x - 3.5;
    const boulder = game.spawnPayload('boulder', 200, 60);
    boulder.px = boulder.x - 1;
    game.spawnPayload('barrel', 60, 300);
    setMode(state, 'sim');
    addScore(state, 350);
    setHeat(state, 68);
    game.world.deliveredCount = 1;
    for (let i = 0; i < 150; i++) stepWorld(game.world, 1 / 60, game.input, { onImpact: () => {} });
    const snap = stageCollapse(game.world, 200, 530);
    spawnDust(game.world.fx, snap.x, snap.y, 18);
    spawnSplinters(game.world.fx, snap.x, snap.y, 14);
    spawnSparks(game.world.fx, snap.x, snap.y, 16, '#ffd23e');
    spawnRing(game.world.fx, snap.x, snap.y, '#e63946');
    evaluateGoals(0, game.world, game.world.goals);
    spawnCallout(game.world.fx, 200, 400, 'M6 TREMOR! TRUSS SNAP! +$350', '#e63946');
    // Back to build: fresh diagonal placed + live preview = construction in progress.
    let na = findNodeNear(game.world.nodes, 320, 500, 12);
    if (!na) { na = createNode(320, 500, {}); game.world.nodes.set(na.id, na); }
    let nb = findNodeNear(game.world.nodes, 410, 440, 12);
    if (!nb) { nb = createNode(410, 440, {}); game.world.nodes.set(nb.id, nb); }
    addMember(game.world, 'timber', na, nb);
    game.world.aim = { active: true, x0: 230, y0: 500, x1: 320, y1: 440 };
    setMode(state, 'build');
    state.paused = true;
    refreshUi();
    return 'cover';
  }
  if (shot === 'catapult') {
    stage(2, 'timber', 430);
    game.spawnPayload('boulder', -110, 448);
    game.world.aim = { active: true, x0: -60, y0: 460, x1: 30, y1: 400 };
    addScore(state, 120);
    evaluateGoals(2, game.world, game.world.goals);
    state.paused = true;
    refreshUi();
    return 'catapult';
  }
  if (shot === 'quake') {
    stage(1, 'steel', 780);
    game.quake(6, 6);
    game.world.tremor.phase = 1.2;
    setMode(state, 'sim');
    addScore(state, 250);
    setHeat(state, 74);
    for (let i = 0; i < 90; i++) stepWorld(game.world, 1 / 60, game.input, { onImpact: () => {} });
    const snap = stageCollapse(game.world, 0, 460, 75);
    spawnDust(game.world.fx, snap.x, snap.y, 16);
    spawnSparks(game.world.fx, snap.x, snap.y, 14, '#ffd23e');
    spawnRing(game.world.fx, snap.x, snap.y, '#e63946');
    evaluateGoals(1, game.world, game.world.goals);
    spawnCallout(game.world.fx, 0, 250, 'M6 TREMOR! TOWER SWAY! +$250', '#e63946');
    state.paused = true;
    refreshUi();
    return 'quake';
  }
  if (shot === 'demo') {
    stage(3, 'charge', 560);
    for (const x of [-150, 0, 150]) {
      const n = findNodeNear(game.world.nodes, x, 460, 12);
      if (n) game.world.charges.push(createCharge(n.id, n.x, n.y));
    }
    setMode(state, 'sim');
    game.detonate();
    addScore(state, 400);
    setHeat(state, 55);
    evaluateGoals(3, game.world, game.world.goals);
    spawnCallout(game.world.fx, 75, 360, 'DEMO! VIADUCT DOWN +$400', '#e63946');
    state.paused = true;
    refreshUi();
    return 'demo';
  }
  showTitleScreen();
  return 'title';
}
