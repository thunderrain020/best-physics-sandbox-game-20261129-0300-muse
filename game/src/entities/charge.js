// Demo charge: attached to a node, detonates with a radial blast.
export function createCharge(nodeId, x, y) {
  return {
    id: 'c' + nodeId + '-' + Math.floor(x) + '-' + Math.floor(y),
    nodeId,
    x, y,
    armed: true,
    detonated: false,
    radius: 170,
    power: 2600,
    blink: 0,
  };
}

export function armCharge(c) { c.armed = true; }
export function disarmCharge(c) { c.armed = false; }

export function detonateCharge(c) {
  if (!c.armed || c.detonated) return false;
  c.detonated = true;
  c.armed = false;
  return true;
}

export function chargeBlastRadius(c, effectScale) {
  return c.radius * (effectScale || 1);
}
