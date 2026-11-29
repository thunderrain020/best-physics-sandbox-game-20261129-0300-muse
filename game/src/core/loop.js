// Fixed-timestep loop: 60 Hz accumulator, render every animation frame.
export function startLoop(update, render) {
  let last = performance.now();
  let acc = 0;
  const STEP = 1000 / 60;
  let running = true;
  let raf = 0;

  function frame(now) {
    if (!running) return;
    let dt = now - last;
    last = now;
    if (dt > 250) dt = 250;
    acc += dt;
    let steps = 0;
    while (acc >= STEP && steps < 5) {
      update(STEP / 1000);
      acc -= STEP;
      steps++;
    }
    if (steps === 5) acc = 0;
    render();
    raf = requestAnimationFrame(frame);
  }

  raf = requestAnimationFrame(frame);
  return {
    stop() { running = false; cancelAnimationFrame(raf); },
    isRunning() { return running; },
  };
}
