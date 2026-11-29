/* =====================================================================
   KNX Academy – nothing is lost when the window closes suddenly
   - the level, quiz or project you are working on is saved continuously (after every change, every few seconds
     and when the window is hidden or closed) and offered again at the next start: "Continue where you left off"
   - every save is also written to a second store that survives a crash: a file in the Android app
     (written immediately) and IndexedDB in the PC and web versions (localStorage may keep the newest
     changes in memory for a few seconds)
   ===================================================================== */
'use strict';

const SESSION_KEY = 'knxa_session_v1';

const SESSION = {
  last: '',
  /* what the player is doing right now – or null on the home screen / after a finished level */
  snapshot() {
    if (A.screen === 'quiz' && A.quiz && !A.quiz.solved) {
      const Q = Object.assign({}, A.quiz, { lv: A.quiz.lv && A.quiz.lv.make ? null : A.quiz.lv, lvN: A.level && !A.quiz.theory ? A.level.n : null });
      return { kind: 'quiz', quiz: Q, mistakes: A.mistakes, hints: A.hints, title: A.quiz.lv ? A.quiz.lv.title : 'Theory test' };
    }
    if ((A.screen === 'work' || A.screen === 'fp') && A.level && !A.done && A.p)
      return { kind: A.level.inst ? 'inst' : 'level', n: A.level.n, title: A.level.title, p: A.p, mistakes: A.mistakes, hints: A.hints, revealed: [...A.revealed], seen: [...A.seen], view: A.view, missionOpen: A.missionOpen };
    if ((A.screen === 'work' || A.screen === 'fp') && A.sandboxId && !A.level) return { kind: 'sandbox', id: A.sandboxId, fp: A.screen === 'fp', title: A.p && A.p.name };
    return null;
  },
  save() {
    if (DUR.restoring) return;   // the page restarts with the restored data
    let s; try { s = SESSION.snapshot(); } catch (e) { return; }
    const j = s ? JSON.stringify(s) : '';
    if (j === SESSION.last) return;
    SESSION.last = j;
    if (!s) { try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* storage unavailable */ } DUR.backup(SESSION_KEY, ''); return; }
    s.t = Date.now(); store.set(SESSION_KEY, s);
  },
  clear() { if (DUR.restoring) return; SESSION.last = ''; try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* storage unavailable */ } DUR.backup(SESSION_KEY, ''); },
  pending() { const s = store.get(SESSION_KEY, null); return s && s.kind && s.t && Date.now() - s.t < 30 * 864e5 ? s : null; },
  offer() {
    const s = SESSION.pending(); if (!s) return;
    const what = s.kind === 'sandbox' ? `your free-practice project <b>${E(s.title || '')}</b>` : s.kind === 'quiz' ? `<b>${E(s.title || 'the theory test')}</b> (question ${(s.quiz.i || 0) + 1} of ${(s.quiz.qs || []).length})` : `<b>${E(s.title || 'level ' + s.n)}</b>`;
    modal('Continue where you left off?', `<p>KNX Academy was closed while you were working on ${what}.</p><p>Everything you had done is saved${s.kind === 'level' || s.kind === 'inst' ? ' – the wiring, addresses, links and downloads, your mistakes and hints' : ''}. <span class="sub">(${new Date(s.t).toLocaleString()})</span></p>`,
      [{ label: 'No, go to the overview', act: 'sessionDrop' }, { label: '▶ Continue', act: 'sessionResume', pri: true }]);
  },
  resume() {
    const s = SESSION.pending(); A.modal = null;
    if (!s) return render();
    try {
      if (s.kind === 'sandbox') { ACT.openProj(s.id); if (s.fp && ACT.openProj3d) ACT.openProj3d(s.id); return; }
      if (s.kind === 'quiz') {
        const Q = s.quiz; if (Q.lvN) { A.level = getLevel(Q.lvN); Q.lv = Q.lv || { title: A.level.title }; A.lvData = { quiz: Q.qs }; A.chapSel = Math.floor((Q.lvN - 1) / 100); } else { A.level = null; A.lvData = null; }
        A.quiz = Q; A.mistakes = s.mistakes || 0; A.hints = s.hints || 0; A.screen = 'quiz'; A.modal = null; render(); return;
      }
      (s.kind === 'inst' ? startInstLevel : startLevel)(s.n);
      A.modal = null; A.p = s.p; A.p.rt = A.p.rt || {};
      A.mistakes = s.mistakes || 0; A.hints = s.hints || 0; A.revealed = new Set(s.revealed || []); A.seen = new Set(s.seen || []);
      if (s.view && s.kind === 'level') A.view = s.view;
      A.missionOpen = s.missionOpen !== false;
      evaluate(); render(); toast('✓ Restored – carry on where you stopped.', 'ok');
    } catch (e) { console.warn(e); SESSION.clear(); A.screen = 'home'; A.level = null; render(); toast('The saved session could not be restored.', 'warn'); }
  },
};

Object.assign(ACT, {
  sessionResume: () => SESSION.resume(),
  sessionDrop: () => { SESSION.clear(); A.modal = null; render(); },
});

/* save after every change of the project … */
(() => {
  const c = window.commit;
  window.commit = function () { const r = c.apply(this, arguments); SESSION.save(); return r; };
  // … after answers in a quiz, in the 3D mode and in the simulator (those do not always commit)
  setInterval(SESSION.save, 3000);
  const r = window.render;   // back on the overview: nothing to continue any more
  window.render = function () { const x = r.apply(this, arguments); if (A.screen === 'home' && SESSION.last) SESSION.save(); return x; };
  document.addEventListener('click', () => setTimeout(SESSION.save, 0), true);
  // … and when the window is hidden, closed or the app goes to the background
  const flush = () => SESSION.save();   // progress itself is saved at every change (re-saving it here could overwrite a newer copy from another window)
  window.addEventListener('pagehide', flush);
  window.addEventListener('beforeunload', flush);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
  window.KNXFlush = flush;   // the Android app calls this when it goes to the background
})();

/* at start: offer the interrupted session (after the welcome dialog for new players) */
setTimeout(() => { if (SAVE.name && !A.modal && SESSION.pending()) SESSION.offer(); }, 350);
