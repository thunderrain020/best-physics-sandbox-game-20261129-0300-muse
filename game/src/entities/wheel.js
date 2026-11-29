// Motorized drive wheel: a circular rigid body attached to a node, applies torque.
export function createWheel(nodeId, x, y, radius) {
  return {
    id: 'w' + nodeId,
    nodeId,
    x, y,
    radius: radius || 16,
    angle: 0,
    torque: 0,
    drive: 0,
    mass: 2.5,
    grounded: false,
  };
}

export function setWheelDrive(w, dir) {
  // dir: -1 left, 0 off, +1 right
  w.drive = dir;
}

export function stepWheel(w, nodes, dt, torqueScale) {
  const n = nodes.get(w.nodeId);
  if (!n) return;
  w.x = n.x; w.y = n.y;
  if (w.drive !== 0) {
    const t = w.drive * (torqueScale || 900) * dt;
    // Apply tangential push at the contact: move the node horizontally.
    if (!n.pinned) {
      n.x += t * dt * 0.06;
    }
    w.angle += w.drive * dt * 6;
  }
  w.torque = w.drive;
}
