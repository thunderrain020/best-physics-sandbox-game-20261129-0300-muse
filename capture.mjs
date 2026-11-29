// CDP screenshot capture for CragRig (headless Chrome, no --screenshot flag).
// Usage: node capture.mjs <url> <out.jpg> [waitMs]
// Launches nothing itself; expects Chrome already running with --remote-debugging-port=9222.
const url = process.argv[2];
const out = process.argv[3];
const waitMs = Number(process.argv[4] || 3500);
if (!url || !out) {
  console.error('Usage: node capture.mjs <url> <out.jpg> [waitMs]');
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Create a fresh target, then navigate explicitly (/json/new ignores the URL param).
const res = await fetch('http://127.0.0.1:9222/json/new?' + new URLSearchParams({ url: 'about:blank' }), { method: 'PUT' });
if (!res.ok) throw new Error('CDP /json/new failed: ' + res.status);
const target = await res.json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.onopen = resolve;
  ws.onerror = reject;
});
let id = 0;
const pending = new Map();
const events = [];
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(JSON.stringify(msg.error)));
    else resolve(msg.result);
  } else if (msg.method) {
    events.push(msg);
  }
};
function send(method, params) {
  return new Promise((resolve, reject) => {
    const mid = ++id;
    pending.set(mid, { resolve, reject });
    ws.send(JSON.stringify({ id: mid, method, params: params || {} }));
  });
}

await send('Page.enable');
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url });
// Wait for load + a few frames.
await new Promise((resolve) => {
  const to = setTimeout(resolve, 8000);
  const orig = ws.onmessage;
  ws.onmessage = (ev) => {
    orig(ev);
    const msg = JSON.parse(ev.data);
    if (msg.method === 'Page.loadEventFired') { clearTimeout(to); resolve(); }
  };
});
await sleep(1500);
// Drain any console errors for the log.
const consoleErrs = events.filter((e) => e.method === 'Runtime.exceptionThrown' || (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error'));
for (const e of consoleErrs) console.log('CONSOLE:', JSON.stringify(e.params).slice(0, 400));
const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
const { writeFileSync } = await import('node:fs');
writeFileSync(out, Buffer.from(shot.data, 'base64'));
console.log('saved', out);
// Close the target.
await fetch('http://127.0.0.1:9222/json/close/' + target.id);
ws.close();
process.exit(0);
