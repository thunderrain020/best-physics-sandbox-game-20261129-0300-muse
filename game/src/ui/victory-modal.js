// End-of-run victory & telemetry summary (DOM modal).
import { memberKn, memberLimitKn, memberLabel } from '../systems/stress.js';

export function showVictory(els, summary, callbacks) {
  const modal = els.modal;
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
  const s = summary;
  modal.innerHTML = `<div class="card">
    <h1>Stage Clear!</h1>
    <p><span class="pill" style="font-size:22px">GRADE ${s.grade}</span> <span class="pill">FEATS ${s.feats}</span> <span class="pill">BEST RUN ${s.bestRun}</span></p>
    <h2>Run Stats</h2>
    <p>Budget saved: <b>$${s.budgetSaved}</b> · Peak stress survived: <b>${s.peakStress}</b> · Zero-snap stages: <b>${s.zeroSnap}</b> · Payloads delivered: <b>${s.delivered}</b></p>
    <h2>Per-Stage Results</h2>
    <p>${s.stageBars}</p>
    <h2>Campaign Chronicle</h2>
    <p>Events &amp; bosses cleared: ${s.eventsCleared}</p>
    <p>Perks &amp; set bonuses: ${s.perks}</p>
    <div class="row">
      <button class="btn" data-act="again">PLAY AGAIN</button>
      <button class="btn ghost" data-act="seed">NEW SEED</button>
      <button class="btn ghost" data-act="endless">ENDLESS</button>
      <button class="btn ghost" data-act="next">NEXT STAGE</button>
    </div>
  </div>`;
  modal.querySelectorAll('[data-act]').forEach((b) => {
    b.addEventListener('click', () => callbacks.onAct(b.getAttribute('data-act')));
  });
}

export function showDefeat(els, summary, callbacks) {
  // Clean, compact post-run FAILURE REPORT card in the bottom-right corner:
  // the live collapse stays visible behind it (transparent backdrop).
  const modal = els.modal;
  modal.classList.remove('hidden');
  modal.classList.add('corner');
  modal.setAttribute('aria-hidden', 'false');
  const f = summary.failed || null;
  const fix = summary.fix || 'Brace the weak joints and try again.';
  modal.innerHTML = `<div class="card failure">
    <h1>FAILURE REPORT</h1>
    <p>${summary.reason || 'The rig collapsed under load.'}</p>
    ${f ? `<p>Failed member: <b>${f.label}</b></p><p>Load vs limit: <b>${f.kn} / ${f.limit} kN</b> · Peak stress: <b>${summary.peakStress}</b></p>` : `<p>Broken members: <b>${summary.broken}</b> · Peak stress: <b>${summary.peakStress}</b></p>`}
    <p class="fix">FIX: ${fix}</p>
    <div class="row">
      <button class="btn" data-act="retry">[B] IMPROVE BUILD</button>
      <button class="btn ghost" data-act="title">TITLE SCREEN</button>
    </div>
  </div>`;
  modal.querySelectorAll('[data-act]').forEach((b) => {
    b.addEventListener('click', () => callbacks.onAct(b.getAttribute('data-act')));
  });
}

// Repair hint for a failed member: brace timber, shorten steel spans,
// swap a snapped cable for steel.
export function fixHintFor(failed) {
  if (!failed) return 'Brace the weak joints and try again.';
  const part = (failed.part || 'timber').toLowerCase();
  const name = (failed.label || 'member').split(' · ')[0];
  if (part === 'timber') return `Brace ${name} or swap to Steel`;
  if (part === 'cable') return `Swap ${name} for a Steel beam`;
  if (part === 'steel') return `Shorten the span or add a Cable stay under ${name}`;
  return `Reinforce ${name} with a Truss brace`;
}

// Attach the failed-member detail (label, load vs limit kN, FIX hint) to a
// defeat summary so the FAILURE REPORT card names the exact member.
export function enrichFailureSummary(world, summary) {
  const failed = (world.members || []).find((m) => m.broken) || null;
  if (!failed) return summary;
  if ((failed.stress || 0) < 0.9) failed.stress = 1.0;
  summary.failed = {
    part: failed.part,
    label: memberLabel(failed),
    kn: memberKn(failed).toFixed(0),
    limit: memberLimitKn(failed).toFixed(0),
  };
  summary.fix = fixHintFor(summary.failed);
  return summary;
}
