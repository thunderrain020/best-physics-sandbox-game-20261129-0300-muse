// Per-stage GOALS checklist (2/3) + victory/defeat evaluation.
export function createGoals(biome) {
  return (biome.goals || []).map((text) => ({ text, done: false }));
}

export function goalsDoneCount(goals) {
  return goals.filter((g) => g.done).length;
}

export function goalsLabel(goals) {
  return `GOALS ${goalsDoneCount(goals)}/${goals.length}`;
}

export function evaluateGoals(stageIndex, world, goals) {
  const biome = world.biome;
  const done = [false, false, false];
  if (stageIndex === 0) {
    done[0] = world.deliveredCount > 0;
    done[1] = world.spent <= biome.goldBudget;
    done[2] = world.brokenCount === 0;
  } else if (stageIndex === 1) {
    done[0] = world.maxHeight <= (biome.beacon ? biome.beacon.y : 320);
    done[1] = world.tremorSurvived === true;
    done[2] = world.brokenCount === 0;
  } else if (stageIndex === 2) {
    done[0] = world.boulderDelivered === true;
    done[1] = (world.bestRange || 0) >= 550;
    done[2] = world.brokenCount === 0;
  } else if (stageIndex === 3) {
    done[0] = (world.collapsePct || 0) >= 85;
    done[1] = world.chargesUsed <= 4;
    done[2] = world.brokenCount >= 0;
  } else if (stageIndex === 4) {
    done[0] = world.cargoDelivered === true;
    done[1] = world.craneHoldTime >= 10;
    done[2] = world.brokenCount === 0;
  } else if (stageIndex === 5) {
    done[0] = world.cartsCrossed >= 2;
    done[1] = world.aftershocksSurvived >= 3;
    done[2] = world.brokenCount === 0;
  } else {
    done[0] = world.members.length > 3;
    done[1] = world.brokenCount > 0;
    done[2] = world.tremorSurvived === true;
  }
  for (let i = 0; i < goals.length && i < done.length; i++) goals[i].done = done[i];
  return goals;
}

export function gradeFromGoals(goals) {
  const n = goalsDoneCount(goals);
  if (n >= 3) return 'S';
  if (n === 2) return 'A';
  if (n === 1) return 'B';
  return 'C';
}
