// Game orchestrator.
import { createState, setMode, setHeat, addScore } from './state.js';
import { centerOn } from './camera.js';
import { createInput } from './input.js';
import { play } from './audio.js';
import { createWorld, buildStarter } from './world.js';
import { triggerTremor, updateTremor } from '../systems/tremor.js';
import { stepWorld } from '../systems/physics.js';
import { detonateAllCharges } from '../systems/explosion.js';
import { spawnSparks, spawnDust, spawnRing, updateFx } from '../render/fx.js';
import { evaluateGoals, gradeFromGoals } from '../systems/goals.js';
import { gradeBonus } from '../systems/economy.js';
import { biomeAt, FREEPLAY, groundHeight } from '../data/biomes.js';
import { createPayload } from '../entities/payload.js';
import { setWheelDrive } from '../entities/wheel.js';
import { moveForeman } from '../entities/foreman.js';
import { updateInspector } from '../entities/inspector.js';
import { setPistonExtend } from '../entities/piston.js';
import { maxStress } from '../systems/stress.js';
import { loadBest, saveBest } from './storage.js';

export function createGame(canvas, els) {
  const state = createState();
  state.bestRun = loadBest();
  const input = createInput(canvas);
  let world = createWorld(biomeAt(0), state.seed);
  buildStarter(world, world.biome.starter || 'bridge');
  centerOn(world.cam, 200, 480);

  const game = { state, world, input, els, canvas };

  game.loadStage = (index, difficulty) => {
    // Retry (same stage) after a failure keeps the ghost of the last break
    // so the build screen shows exactly which beam to fix (V7 Detail #4).
    const retry = index === state.stageIndex;
    const ghost = retry && world.lastBreak ? { ...world.lastBreak } : null;
    state.stageIndex = index;
    if (difficulty) state.difficulty = difficulty;
    state.attempts = (state.attempts || 0) + 1;
    const biome = index >= 6 ? FREEPLAY : biomeAt(index);
    state.budget = biome.budget;
    state.spent = 0;
    state.score = 0;
    state.heat = 0;
    world = createWorld(biome, state.seed + index * 101);
    if (ghost) world.ghostBreak = ghost;
    buildStarter(world, biome.starter || 'bridge');
    state.goals = world.goals;
    centerOn(world.cam, 200, 480);
    game.world = world;
    setMode(state, 'build');
  };

  game.spawnPayload = (kind, x, y) => {
    const p = createPayload(kind, x, y, {});
    world.payloads.push(p);
    return p;
  };

  game.detonate = () => {
    const r = detonateAllCharges(world, world.effects.blastRadius || 1);
    for (const b of r.blasts) {
      spawnRing(world.fx, b.x, b.y, '#f0a830');
      spawnDust(world.fx, b.x, b.y, 14);
      spawnSparks(world.fx, b.x, b.y, 18, '#e63946');
    }
    if (r.count > 0) { play('blast'); world.chargesUsed += r.count; }
    return r.count;
  };

  game.quake = (mag, dur) => {
    triggerTremor(world.tremor, mag || 6, dur || 6);
    play('quake');
    spawnDust(world.fx, world.cam.x, 560, 20);
  };

  game.resetSim = () => {
    const biome = world.biome;
    const seed = world.seed;
    const spent = state.spent;
    const keepMembers = world.members.filter((m) => !m.broken);
    const keepPistons = world.pistons.filter((p) => !p.broken);
    const fresh = createWorld(biome, seed);
    fresh.members = keepMembers;
    fresh.pistons = keepPistons;
    for (const m of keepMembers) { m.stress = 0; m.heat = 0; }
    for (const p of keepPistons) { p.stress = 0; p.heat = 0; }
    fresh.nodes = world.nodes;
    for (const n of fresh.nodes.values()) { n.px = n.x; n.py = n.y; n.stress = 0; }
    world = fresh;
    state.spent = spent;
    game.world = world;
    setMode(state, 'build');
  };

  game.update = (dt) => {
    state.time += dt;
    const slow = state.slowMo ? 0.25 : 1;
    // Slow-mo reserve (V7).
    state.slowMoReserve = Math.min(100, Math.max(0, state.slowMoReserve + (state.slowMo ? -dt * 6 : dt * 3)));
    if (state.mode === 'sim' && !state.paused) {
      const broke = stepWorld(world, dt * slow, input, {
        onImpact: (p, imp) => {
          spawnDust(world.fx, p.x, p.y + p.radius, 4);
          if (imp > 12) play('thud');
        },
      });
      if (broke > 0) { play('snap'); world.snapCount = (world.snapCount || 0) + broke; }
      updateTremor(world.tremor, dt * slow);
      world.simTime = (world.simTime || 0) + dt * slow;
      world.loadHistory.push(maxStress(world.members, world.pistons));
      if (world.loadHistory.length > 48) world.loadHistory.shift();
      const ext = input.isDown('w') || input.isDown('ArrowUp') ? 1.55 : input.isDown('s') || input.isDown('ArrowDown') ? 0.6 : 1.0;
      for (const p of world.pistons) setPistonExtend(p, ext, 0.12);
      const dir = (input.isDown('d') || input.isDown('ArrowRight') ? 1 : 0) - (input.isDown('a') || input.isDown('ArrowLeft') ? 1 : 0);
      for (const w of world.wheels) setWheelDrive(w, dir);
      world.spent = state.spent;
      evaluateGoals(state.stageIndex, world, world.goals);
      state.goals = world.goals;
      const done = world.goals.filter((g) => g.done).length;
      if (done >= 2 && world.goals.length >= 2 && !world._cleared) {
        world._cleared = true;
        const grade = gradeFromGoals(world.goals);
        addScore(state, 400 + gradeBonus(grade));
        play('win');
        saveBest(state.score);
        if (game.onStageClear) game.onStageClear(grade);
      }
      const peak = maxStress(world.members, world.pistons);
      world.peakStress = Math.max(world.peakStress || 0, peak);
      setHeat(state, Math.min(100, peak * 110));
      if (world.brokenCount > 14 && !world._failed) {
        world._failed = true;
        play('lose');
        if (game.onStageFail) game.onStageFail({ broken: world.brokenCount, peakStress: (world.peakStress || 0).toFixed(2) });
      }
    }
    updateInspector(world.inspector, world, state.time, dt);
    if (!state.paused) updateFx(world.fx, dt);
    moveForeman(world.foreman, (input.isDown('d') ? 1 : 0) - (input.isDown('a') ? 1 : 0), dt, (x) => groundHeight(world.biome, x));
    input.endFrame();
  };

  game.onStageClear = null;
  game.onStageFail = null;
  return game;
}
