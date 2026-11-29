// Pan/zoom camera. World units are pixels at zoom 1; canvas is 1280x720 logical.
export function createCamera() {
  return { x: 0, y: 0, zoom: 1, minZoom: 0.5, maxZoom: 2.0 };
}

export function screenToWorld(cam, sx, sy, cw, ch) {
  return {
    x: (sx - cw / 2) / cam.zoom + cam.x,
    y: (sy - ch / 2) / cam.zoom + cam.y,
  };
}

export function worldToScreen(cam, wx, wy, cw, ch) {
  return {
    x: (wx - cam.x) * cam.zoom + cw / 2,
    y: (wy - cam.y) * cam.zoom + ch / 2,
  };
}

export function panBy(cam, dx, dy) {
  cam.x += dx / cam.zoom;
  cam.y += dy / cam.zoom;
}

export function zoomAt(cam, sx, sy, factor, cw, ch) {
  const before = screenToWorld(cam, sx, sy, cw, ch);
  cam.zoom = Math.max(cam.minZoom, Math.min(cam.maxZoom, cam.zoom * factor));
  const after = screenToWorld(cam, sx, sy, cw, ch);
  cam.x += before.x - after.x;
  cam.y += before.y - after.y;
}

export function centerOn(cam, x, y) {
  cam.x = x;
  cam.y = y;
}

export function applyTransform(ctx, cam, cw, ch) {
  ctx.setTransform(cam.zoom, 0, 0, cam.zoom, cw / 2 - cam.x * cam.zoom, ch / 2 - cam.y * cam.zoom);
}

export function resetTransform(ctx, cw, ch) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
