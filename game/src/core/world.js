// World factory + starter rigs (bridge / tower / catapult / viaduct / crane).
import { createRng } from './rng.js';
import { createTremor } from '../systems/tremor.js';
import { createFx } from '../render/fx.js';
import { createGoals } from '../systems/goals.js';
import { propsForBiome } from '../data/props.js';
import { createNode, resetNodeIds } from '../entities/node.js';
import { resetMemberIds } from '../entities/member.js';
import { resetPayloadIds } from '../entities/payload.js';
import { createForeman } from '../entities/foreman.js';
import { createInspector } from '../entities/inspector.js';
import { addMember, findNodeNear } from '../systems/constraints.js';
import { createCamera } from './camera.js';

export function createWorld(biome, seed) {
  resetNodeIds(); resetMemberIds(); resetPayloadIds();
  const rng = createRng(seed);
  const world = {
    biome, seed, rng,
    nodes: new Map(), members: [], pistons: [], wheels: [], charges: [], payloads: [],
    foreman: createForeman(-350, 534), inspector: createInspector(-200, 534),
    tremor: createTremor(), fx: createFx(),
    time: 0, brokenCount: 0, deliveredCount: 0, spent: 0, lastBreak: null,
    snapCount: 0, winchTension: 0, surge: false, layeredGoal: '', demoExact: null,
    goals: createGoals(biome), props: propsForBiome(biome.zone || 0, rng),
    maxHeight: 9999, tremorSurvived: false, bestRange: 0, collapsePct: 0,
    chargesUsed: 0, cargoDelivered: false, craneHoldTime: 0, cartsCrossed: 0,
    aftershocksSurvived: 0, boulderDelivered: false,
    route: null, aim: null, undoStack: [], redoStack: [], loadHistory: [],
    effects: { wheelTorque: 900, blastRadius: 1, steelBreak: 1, timberBreak: 1, allBreak: 1, boulderRange: 1, springDamp: 1, pistonSpeed: 1, debrisScore: 1 },
    cam: createCamera(),
    startX: 0, startY: 0,
  };
  for (const a of biome.anchors || []) {
    const n = createNode(a.x, a.y, { pinned: true, isAnchor: true });
    world.nodes.set(n.id, n);
  }
  return world;
}

export function buildStarter(world, kind) {
  const addBeam = (x0, y0, x1, y1, part) => {
    let a = findNodeNear(world.nodes, x0, y0, 12);
    if (!a) { a = createNode(x0, y0, {}); world.nodes.set(a.id, a); }
    let b = findNodeNear(world.nodes, x1, y1, 12);
    if (!b) { b = createNode(x1, y1, {}); world.nodes.set(b.id, b); }
    return addMember(world, part || 'timber', a, b);
  };
  const B = world.biome;
  if (kind === 'bridge') {
    const y = 560, x0 = -40, x1 = 500, n = 6, h = 60;
    for (let i = 0; i < n; i++) {
      const xa = x0 + ((x1 - x0) * i) / n, xb = x0 + ((x1 - x0) * (i + 1)) / n;
      addBeam(xa, y, xb, y, i % 2 === 0 ? 'steel' : 'timber');
      addBeam(xa, y - h, xb, y - h, 'timber');
      // X-bracing: both diagonals per panel for a rigid truss.
      addBeam(xa, y, xb, y - h, 'timber');
      addBeam(xa, y - h, xb, y, 'cable');
    }
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      addBeam(x, y - h, x, y, 'timber');
    }
  } else if (kind === 'tower') {
    let y = 600;
    for (let level = 0; level < 4; level++) {
      const w = 90 - level * 14;
      addBeam(-w, y, w, y, 'steel');
      addBeam(-w, y, -w + 18, y - 70, 'timber');
      addBeam(w, y, w - 18, y - 70, 'timber');
      addBeam(-w + 18, y - 70, w - 18, y - 70, 'timber');
      addBeam(-w, y, w - 18, y - 70, 'cable');
      addBeam(w, y, -w + 18, y - 70, 'cable');
      y -= 70;
    }
  } else if (kind === 'catapult') {
    addBeam(-220, 580, -120, 580, 'steel');
    addBeam(-220, 580, -170, 480, 'timber');
    addBeam(-120, 580, -170, 480, 'timber');
    addBeam(-170, 480, -60, 460, 'timber');
    addBeam(-60, 460, -60, 580, 'steel');
    addBeam(-170, 480, -60, 460, 'timber');
  } else if (kind === 'viaduct') {
    for (let i = 0; i < 5; i++) {
      const x = -300 + i * 150;
      addBeam(x, 460, x + 150, 460, 'steel');
      addBeam(x, 460, x, 600, 'timber');
      addBeam(x + 150, 460, x + 150, 600, 'timber');
      addBeam(x, 460, x + 150, 600, 'timber');
      addBeam(x + 150, 460, x, 600, 'timber');
    }
  } else if (kind === 'crane') {
    addBeam(-80, 540, -80, 380, 'steel');
    addBeam(-80, 380, 220, 380, 'steel');
    addBeam(-80, 540, 60, 380, 'cable');
    addBeam(220, 380, 220, 460, 'cable');
  }
  world.startX = (B.anchors[0] && B.anchors[0].x) || 0;
  world.startY = 540;
}
