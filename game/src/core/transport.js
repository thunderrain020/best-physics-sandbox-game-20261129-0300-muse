// Sim transport: Undo/Redo + Rewind/Step/Replay controls (toolbar + keys).
// Undo pops the last build action onto the redo stack; redo re-applies it.
// Rewind resets to the build state (members kept, sim cleared); Step advances
// one 1/60 s frame while paused; Replay rewinds and re-runs the sim.
import { setMode, refund } from './state.js';
import { stepWorld } from '../systems/physics.js';
import { removeMember } from '../systems/constraints.js';

export function undoGame(game) {
  const { state, world } = game;
  const act = world.undoStack.pop();
  if (!act) return;
  if (act.type === 'member') {
    removeMember(world, act.member);
    refund(state, act.cost || 0);
  } else if (act.type === 'payload') {
    const i = world.payloads.indexOf(act.payload);
    if (i >= 0) world.payloads.splice(i, 1);
  } else if (act.type === 'node') {
    world.nodes.delete(act.node.id);
  }
  world.redoStack.push(act);
}

export function redoGame(game) {
  const { state, world } = game;
  const act = world.redoStack.pop();
  if (!act) return;
  if (act.type === 'member') {
    if (act.member.part === 'piston') world.pistons.push(act.member);
    else world.members.push(act.member);
    state.spent += act.cost || 0;
  } else if (act.type === 'payload') {
    world.payloads.push(act.payload);
  } else if (act.type === 'node') {
    world.nodes.set(act.node.id, act.node);
  }
  world.undoStack.push(act);
}

export function rewindGame(game) {
  game.resetSim();
}

export function stepGame(game) {
  const { state, world, input } = game;
  if (state.mode !== 'sim' || !state.paused) return;
  stepWorld(world, 1 / 60, input, { onImpact: () => {} });
}

export function replayGame(game) {
  game.resetSim();
  setMode(game.state, 'sim');
  game.state.paused = false;
}
