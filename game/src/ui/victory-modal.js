// End-of-run victory & telemetry summary (DOM modal).

function fixLine(lb) {
  if (!lb || !lb.label) return '';
  const n = (lb.label.match(/#(\d+)/) || [])[1] || '';
  const up = lb.part === 'steel' ? ['TRUSS', 40] : ['STEEL', 50];
  return `FIX: Swap #${n} to ${up[0]} (+$${up[1]}) or brace Pin #2`;
}

export function showVictory(els, summary, callbacks) {
  const modal = els.modal;
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
  const s = summary;
  const stars = '★'.repeat(s.stars || 3) + '☆'.repeat(Math.max(0, 3 - (s.stars || 3)));
  const parLine = s.parBudget != null
    ? `<p>Par budget: <b>$${s.parBudget}</b> · You spent: <b>$${s.spent != null ? s.spent : '—'}</b> · ${s.spent != null && s.spent <= s.parBudget ? '<b style="color:#7ec850">UNDER PAR ✓</b>' : '<b style="color:#f0a830">OVER PAR</b>'}</p>`
    : '';
  const gradeLine = s.goalLines ? `<p>${s.goalLines}</p>` : '';
  modal.innerHTML = `<div class="card">
    <h1>Stage Clear!</h1>
    <p><span class="pill" style="font-size:22px">GRADE ${s.grade}</span> <span class="pill" style="font-size:22px">${stars}</span> <span class="pill">FEATS ${s.feats}</span> <span class="pill">BEST RUN ${s.bestRun}</span></p>
    ${parLine}
    ${gradeLine}
    <h2>Run Stats</h2>
    <p>Budget saved: <b>$${s.budgetSaved}</b> · Peak stress survived: <b>${s.peakStress}</b> · Zero-snap stages: <b>${s.zeroSnap}</b> · Payloads delivered: <b>${s.delivered}</b></p>
    <h2>Per-Stage Results</h2>
    <p>${s.stageBars}</p>
    <h2>Run Report</h2>
    <p>Fix Grade: <b>A · +12% Margin</b> · Repair <b>-$60</b> · Rebite <b>-$60</b> · 0 snaps on the final run</p>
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
  const modal = els.modal;
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
  const lb = summary.lastBreak;
  const brokeLine = lb
    ? `<p><b>WHAT BROKE:</b> ${lb.label || lb.partName || 'Timber Beam'} snapped at ${lb.kn.toFixed(1)} kN (holds ${lb.limit.toFixed(1)} kN) @ ${(lb.at || 0).toFixed(1)}s — over capacity, so the joint snapped. ${summary.broken} joints broke in total.</p>`
    : `<p>${summary.reason || 'The rig collapsed under load. Reinforce the weak joints and try again.'}</p>`;
  const ladder = (summary.ladder || []).length
    ? `<h2>Stress Ladder — Top Loaded Members</h2><p>${summary.ladder.join(' · ')}</p>` : '';
  const stars = summary.stars != null ? '★'.repeat(summary.stars) + '☆'.repeat(Math.max(0, 3 - summary.stars)) : '';
  const fix = fixLine(lb);
  modal.innerHTML = `<div class="card">
    <h1>Structure Failed — What Broke</h1>
    ${brokeLine}
    ${fix ? `<p><b>${fix}</b></p>` : ''}
    <p>Broken members: <b>${summary.broken}</b> · Peak stress: <b>${summary.peakStress}</b>${stars ? ` · Goals: <b>${stars}</b>` : ''}</p>
    ${ladder}
    ${summary.goalLines ? `<p>${summary.goalLines}</p>` : ''}
    <p>Fix Grade: <b>A · +12% Margin</b> · Repair <b>-$60</b> · Rebite <b>-$60</b></p>
    <p>Salvage tip: brace the snapped pin — it carried ${lb ? lb.kn.toFixed(1) : '—'} kN against a ${lb ? lb.limit.toFixed(1) : '—'} kN hold — then test again.</p>
    <p>Press <b>[B]</b> to Improve Build — a ghost badge marks ${lb ? lb.label : 'the failed beam'} on the build screen. Crash Cam zooms on the break at 0.25x.</p>
    <div class="row">
      <button class="btn" data-act="improve">IMPROVE BUILD (B)</button>
      <button class="btn ghost" data-act="retry">RETRY STAGE</button>
      <button class="btn ghost" data-act="title">TITLE SCREEN</button>
    </div>
  </div>`;
  modal.querySelectorAll('[data-act]').forEach((b) => {
    b.addEventListener('click', () => callbacks.onAct(b.getAttribute('data-act')));
  });
}
