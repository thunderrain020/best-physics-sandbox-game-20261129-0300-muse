// localStorage save slots (3) + best-run persistence. All access guarded.
const KEY = 'cragrig-slots-v1';
const BEST_KEY = 'cragrig-best-v1';

function read(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function write(key, value) {
  try { window.localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { return false; }
}

export function loadSlots() {
  const slots = read(KEY);
  if (Array.isArray(slots) && slots.length === 3) return slots;
  return [null, null, null];
}

export function saveSlot(index, data) {
  const slots = loadSlots();
  slots[index] = { ...data, savedAt: Date.now() };
  return write(KEY, slots);
}

export function loadSlot(index) {
  return loadSlots()[index] || null;
}

export function clearSlot(index) {
  const slots = loadSlots();
  slots[index] = null;
  return write(KEY, slots);
}

export function loadBest() {
  const v = read(BEST_KEY);
  return typeof v === 'number' ? v : 0;
}

export function saveBest(score) {
  if (score > loadBest()) return write(BEST_KEY, score);
  return false;
}
