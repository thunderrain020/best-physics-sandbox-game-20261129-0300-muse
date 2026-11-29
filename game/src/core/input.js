// Mouse + keyboard input. Tracks position, buttons, drag, wheel, and key state.
export function createInput(canvas) {
  const input = {
    mouseX: 0, mouseY: 0,
    mouseDown: false, mouseDownAt: null,
    rightDown: false,
    dragStart: null, dragMoved: false,
    wheelDelta: 0,
    keys: new Set(),
    pressed: new Set(),
    onKey: null, onClick: null, onRightClick: null, onWheel: null,
  };

  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
  };

  canvas.addEventListener('mousemove', (e) => {
    const p = pos(e);
    input.mouseX = p.x; input.mouseY = p.y;
    if (input.dragStart) {
      const dx = p.x - input.dragStart.x, dy = p.y - input.dragStart.y;
      if (Math.hypot(dx, dy) > 4) input.dragMoved = true;
    }
  });
  canvas.addEventListener('mousedown', (e) => {
    const p = pos(e);
    input.mouseX = p.x; input.mouseY = p.y;
    if (e.button === 0) { input.mouseDown = true; input.mouseDownAt = p; input.dragStart = p; input.dragMoved = false; }
    if (e.button === 2) { input.rightDown = true; }
    e.preventDefault();
  });
  canvas.addEventListener('mouseup', (e) => {
    const p = pos(e);
    if (e.button === 0) {
      input.mouseDown = false;
      if (input.dragStart && !input.dragMoved && input.onClick) input.onClick(p.x, p.y);
      input.dragStart = null;
    }
    if (e.button === 2) {
      input.rightDown = false;
      if (input.onRightClick) input.onRightClick(p.x, p.y);
    }
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    input.wheelDelta = e.deltaY;
    if (input.onWheel) input.onWheel(e.deltaY);
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    input.keys.add(k);
    input.pressed.add(k);
    if (input.onKey) input.onKey(k, e);
    if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    input.keys.delete(k);
  });
  window.addEventListener('blur', () => { input.keys.clear(); input.mouseDown = false; });

  input.isDown = (k) => input.keys.has(k);
  input.wasPressed = (k) => input.pressed.has(k);
  input.endFrame = () => { input.pressed.clear(); input.wheelDelta = 0; };
  return input;
}
