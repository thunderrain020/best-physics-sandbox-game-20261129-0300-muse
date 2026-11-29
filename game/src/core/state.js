// Game state machine + run/session state. Modes: title, build, sim, draft, victory, defeat.
export const MODES = ['title', 'build', 'sim', 'draft', 'victory', 'defeat'];

export function createState() {
  return {
    mode: 'title',
    prevMode: 'title',
    stageIndex: 0,
    difficulty: 'Standard',
    seed: 1337,
    seedLabel: 'SEED #1337',
    budget: 1200,
    spent: 0,
    score: 0,
    stars: 0,
    heat: 0,
    heatTier: 0,
    time: 0,
    simTime: 0,
    slowMo: false,
    slowMoReserve: 100,
    showContract: false,
    showSpawn: false,
    paused: false,
    showStress: true,
    showForces: true,
    blueprint: false,
    attempts: 0,
    fixHint: '',
    gridSnap: true,
    selectedPart: 'timber',
    goals: [false, false, false],
    draft: null,
    draftRerolls: 1,
    relics: [],
    feats: [],
    bestRun: 0,
    endless: false,
    endlessUnlocked: false,
    dailySeed: false,
    runId: 0,
    message: '',
    messageAt: 0,
    callout: '',
    calloutAt: 0,
  };
}

export function setMode(state, mode) {
  if (!MODES.includes(mode)) return;
  state.prevMode = state.mode;
  state.mode = mode;
}

export function addScore(state, n) {
  state.score += n;
  if (state.score > state.bestRun) state.bestRun = state.score;
}

export function setHeat(state, v) {
  state.heat = Math.max(0, Math.min(100, v));
  state.heatTier = state.heat >= 66 ? 3 : state.heat >= 33 ? 2 : state.heat > 0 ? 1 : 0;
}

export function spend(state, cost) {
  if (state.spent + cost > state.budget) return false;
  state.spent += cost;
  return true;
}

export function refund(state, cost) {
  state.spent = Math.max(0, state.spent - cost);
}

export function setPaused(state, p) { state.paused = p; }
export function togglePause(state) { state.paused = !state.paused; return state.paused; }
export function toggleSlowMo(state) { state.slowMo = !state.slowMo; return state.slowMo; }
