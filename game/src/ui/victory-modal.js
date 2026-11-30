// End-of-run victory & telemetry summary (DOM modal).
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
  const modal = els.modal;
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
  modal.innerHTML = `<div class="card">
    <h1>Structure Failed</h1>
    <p>${summary.reason || 'The rig collapsed under load. Reinforce the weak joints and try again.'}</p>
    ${summary.firstSnap ? `<p>First failure: <b>${summary.firstSnap.part.toUpperCase()}</b> snapped at <b>${summary.firstSnap.stress}×</b> load — that joint carried the most force. Brace it or reroute the load path.</p>` : ''}
    <p>Broken members: <b>${summary.broken}</b> · Peak stress: <b>${summary.peakStress}</b></p>
    <p>Press <b>[B]</b> to rebuild and retry.</p>
    <div class="row">
      <button class="btn" data-act="retry">RETRY STAGE</button>
      <button class="btn ghost" data-act="title">TITLE SCREEN</button>
    </div>
  </div>`;
  modal.querySelectorAll('[data-act]').forEach((b) => {
    b.addEventListener('click', () => callbacks.onAct(b.getAttribute('data-act')));
  });
}
