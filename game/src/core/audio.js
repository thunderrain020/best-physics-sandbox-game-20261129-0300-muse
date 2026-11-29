// Procedural Web Audio SFX — all sounds synthesized, no audio files, offline.
let ctx = null;
let master = null;
let muted = false;

function ensure() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
  } catch { return null; }
  return ctx;
}

export function unlockAudio() {
  const c = ensure();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
}

export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.35; }
export function isMuted() { return muted; }

function tone(freq, dur, type, vol, slideTo) {
  const c = ensure();
  if (!c || muted) return;
  const t = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  g.gain.setValueAtTime(vol || 0.2, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + dur + 0.02);
}

function noise(dur, vol, filterFreq, type) {
  const c = ensure();
  if (!c || muted) return;
  const t = c.currentTime;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = type || 'lowpass';
  f.frequency.value = filterFreq || 1200;
  const g = c.createGain();
  g.gain.setValueAtTime(vol || 0.25, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(f); f.connect(g); g.connect(master);
  src.start(t);
}

export function play(name, opt) {
  const o = opt || {};
  switch (name) {
    case 'click': tone(660, 0.06, 'square', 0.12); break;
    case 'place': tone(320, 0.09, 'triangle', 0.2, 520); break;
    case 'snap': noise(0.16, 0.35, 900, 'bandpass'); tone(180, 0.12, 'sawtooth', 0.15, 60); break;
    case 'clang': tone(1180, 0.22, 'square', 0.12, 700); tone(1760, 0.18, 'sine', 0.08, 900); break;
    case 'hiss': noise(0.35, 0.16, 3200, 'highpass'); break;
    case 'rumble': tone(48, 0.9, 'sine', 0.4, 30); noise(0.9, 0.22, 220, 'lowpass'); break;
    case 'blast': noise(0.7, 0.5, 700, 'lowpass'); tone(90, 0.5, 'sine', 0.4, 28); break;
    case 'coin': tone(880, 0.1, 'sine', 0.18); setTimeout(() => tone(1320, 0.16, 'sine', 0.18), 70); break;
    case 'win': [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.2), i * 110)); break;
    case 'lose': [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.25, 'triangle', 0.18), i * 130)); break;
    case 'draft': tone(440, 0.12, 'triangle', 0.2, 660); tone(660, 0.14, 'triangle', 0.16, 880); break;
    case 'quake': tone(55, 1.4, 'sine', 0.35, 32); noise(1.4, 0.18, 160, 'lowpass'); break;
    case 'thud': tone(120, 0.12, 'sine', 0.25, 55); break;
    default: tone(440, 0.08, 'sine', 0.12); break;
  }
}
