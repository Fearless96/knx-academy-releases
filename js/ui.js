/* =====================================================================
   KNX Academy – user interface (engineering-tool style workspace)
   ===================================================================== */
'use strict';

/* ------------------------------- Icons ----------------------------------- */
const ICONS = {
  building: '<path d="M4 21V5l8-3 8 3v16" fill="#dfe7ee" stroke="#4d6375"/><path d="M8 8h2M14 8h2M8 12h2M14 12h2M8 16h2M14 16h2" stroke="#4d6375"/><path d="M2 21h20" stroke="#4d6375"/>',
  floor: '<path d="M3 9l9-5 9 5-9 5z" fill="#e7eef4" stroke="#4d6375"/><path d="M3 14l9 5 9-5" stroke="#4d6375" fill="none"/>',
  room: '<rect x="3" y="4" width="18" height="16" rx="1" fill="#fff6dc" stroke="#a07a1e"/><path d="M3 12h7v8" stroke="#a07a1e" fill="none"/>',
  dist: '<rect x="4" y="2" width="16" height="20" rx="1.5" fill="#eceff1" stroke="#555"/><path d="M7 7h10M7 12h10M7 17h10" stroke="#777" stroke-width="2.5"/>',
  sensor: '<rect x="4" y="4" width="16" height="16" rx="3" fill="#fff" stroke="#3a6fd8"/><rect x="8" y="7" width="8" height="10" rx="1.5" fill="#dbe7fb" stroke="#3a6fd8"/>',
  actuator: '<rect x="3" y="4" width="18" height="16" rx="1.5" fill="#e9f4e3" stroke="#3f8422"/><circle cx="8" cy="12" r="2" fill="#3f8422"/><circle cx="16" cy="12" r="2" fill="#3f8422"/>',
  system: '<rect x="5" y="3" width="14" height="18" rx="1.5" fill="#f3e9fb" stroke="#7a4fc4"/><path d="M9 9h6M9 13h6" stroke="#7a4fc4"/><circle cx="12" cy="17" r="1.3" fill="#7a4fc4"/>',
  load: '<circle cx="12" cy="10" r="6" fill="#fff4b8" stroke="#b88a00"/><path d="M9 17h6M10 20h4" stroke="#b88a00"/>',
  topo: '<circle cx="12" cy="4" r="2.5" fill="#4f9d2d"/><circle cx="5" cy="19" r="2.5" fill="#4f9d2d"/><circle cx="19" cy="19" r="2.5" fill="#4f9d2d"/><path d="M12 6.5V12M12 12H5v4.5M12 12h7v4.5" stroke="#4d6375" fill="none"/>',
  area: '<rect x="3" y="5" width="18" height="14" rx="2" fill="#e5f1fb" stroke="#2f6db5"/><path d="M7 12h10" stroke="#2f6db5"/>',
  line: '<path d="M3 12h18" stroke="#2f6db5" stroke-width="3"/><circle cx="7" cy="12" r="2" fill="#fff" stroke="#2f6db5"/><circle cx="17" cy="12" r="2" fill="#fff" stroke="#2f6db5"/>',
  ga: '<rect x="3" y="6" width="18" height="12" rx="2" fill="#e9f4e3" stroke="#3f8422"/><path d="M7 12h10M12 9v6" stroke="#3f8422"/>',
  main: '<path d="M3 6h7l2 2h9v11H3z" fill="#fde9b6" stroke="#a07a1e"/>',
  middle: '<path d="M4 7h6l2 2h8v9H4z" fill="#fff2cf" stroke="#a07a1e"/>',
  add: '<circle cx="12" cy="12" r="9" fill="#e6f2de" stroke="#3f8422"/><path d="M12 7v10M7 12h10" stroke="#3f8422" stroke-width="2"/>',
  del: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13" fill="#fdecea" stroke="#c62828"/>',
  dl: '<path d="M12 3v12M7 10l5 5 5-5" stroke="#2f6db5" stroke-width="2" fill="none"/><path d="M4 19h16" stroke="#2f6db5" stroke-width="2"/>',
  dlia: '<path d="M12 3v9M8 8l4 4 4-4" stroke="#2f6db5" stroke-width="2" fill="none"/><rect x="4" y="15" width="16" height="6" rx="1" fill="#e5f1fb" stroke="#2f6db5"/><text x="12" y="20" font-size="5" text-anchor="middle" fill="#2f6db5" font-family="Arial" font-weight="700">IA</text>',
  dlall: '<path d="M8 3v9M4 8l4 4 4-4M16 3v9M12 8l4 4 4-4" stroke="#2f6db5" stroke-width="2" fill="none"/><path d="M3 19h18" stroke="#2f6db5" stroke-width="2"/>',
  prog: '<rect x="4" y="4" width="16" height="16" rx="2" fill="#f5f5f5" stroke="#555"/><circle cx="9" cy="12" r="3" fill="#444"/><circle cx="16" cy="12" r="2" fill="#ff2a2a"/>',
  monitor: '<rect x="3" y="4" width="18" height="13" rx="1.5" fill="#e9eef2" stroke="#4d6375"/><path d="M5 13l3-4 3 3 3-5 3 4 2-2" stroke="#4f9d2d" fill="none"/><path d="M9 21h6M12 17v4" stroke="#4d6375"/>',
  cabinet: '<rect x="3" y="3" width="18" height="18" rx="1.5" fill="#eceff1" stroke="#555"/><path d="M3 10h18" stroke="#999" stroke-width="3"/><path d="M7 14c2 5 8 5 10 0" stroke="#d62828" fill="none"/><path d="M7 15c2 4 8 4 10 0" stroke="#222" fill="none"/>',
  sim: '<path d="M3 11l9-7 9 7v9H3z" fill="#fff6dc" stroke="#a07a1e"/><circle cx="12" cy="13" r="3" fill="#ffe35a" stroke="#d29b00"/>',
  home: '<path d="M3 11l9-7 9 7" stroke="#4d6375" fill="none" stroke-width="2"/><path d="M6 10v10h12V10" stroke="#4d6375" fill="#eef2f5"/>',
  save: '<path d="M4 4h13l3 3v13H4z" fill="#e5f1fb" stroke="#2f6db5"/><rect x="8" y="4" width="7" height="5" fill="#fff" stroke="#2f6db5"/><rect x="7" y="13" width="10" height="7" fill="#fff" stroke="#2f6db5"/>',
  book: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z" fill="#eef5fc" stroke="#2f6db5"/><path d="M12 6v14" stroke="#2f6db5"/>',
  hint: '<path d="M12 3a6 6 0 0 0-3.5 10.9V17h7v-3.1A6 6 0 0 0 12 3z" fill="#fff4b8" stroke="#b88a00"/><path d="M9.5 20h5" stroke="#b88a00" stroke-width="2"/>',
  check: '<circle cx="12" cy="12" r="9" fill="#e6f2de" stroke="#3f8422"/><path d="M7.5 12.5l3 3 6-6.5" stroke="#3f8422" stroke-width="2" fill="none"/>',
  connect: '<path d="M7 7h4v10H7zM13 9h4v6h-4z" fill="#e5f1fb" stroke="#2f6db5"/><path d="M3 12h4M17 12h4" stroke="#2f6db5" stroke-width="2"/>',
  restart: '<path d="M5 12a7 7 0 1 0 2-5" stroke="#4d6375" stroke-width="2" fill="none"/><path d="M4 3v5h5" stroke="#4d6375" stroke-width="2" fill="none"/>',
  story: '<path d="M5 3h11l3 3v15H5z" fill="#f3e9fb" stroke="#7a4fc4"/><path d="M8 9h8M8 13h8M8 17h5" stroke="#7a4fc4"/>',
  practice: '<rect x="3" y="5" width="18" height="14" rx="2" fill="#e9f4e3" stroke="#3f8422"/><path d="M7 15l3-3 2 2 5-5" stroke="#3f8422" fill="none" stroke-width="1.6"/>',
  profile: '<circle cx="12" cy="8" r="4" fill="#e5f1fb" stroke="#2f6db5"/><path d="M4 21c1-5 15-5 16 0" fill="#e5f1fb" stroke="#2f6db5"/>',
  settings: '<circle cx="12" cy="12" r="3.2" fill="none" stroke="#4d6375" stroke-width="1.8"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" stroke="#4d6375" stroke-width="1.8"/>',
  export: '<path d="M12 15V3M7 8l5-5 5 5" stroke="#2f6db5" stroke-width="2" fill="none"/><path d="M4 14v6h16v-6" stroke="#2f6db5" stroke-width="2" fill="none"/>',
  import: '<path d="M12 3v12M7 10l5 5 5-5" stroke="#2f6db5" stroke-width="2" fill="none"/><path d="M4 14v6h16v-6" stroke="#2f6db5" stroke-width="2" fill="none"/>',
  diag: '<circle cx="10" cy="10" r="6" fill="#eef5fc" stroke="#2f6db5" stroke-width="1.8"/><path d="M14.5 14.5L20 20" stroke="#2f6db5" stroke-width="2.4"/>',
  wire: '<path d="M4 18c4-14 12 2 16-12" stroke="#d62828" stroke-width="2.4" fill="none"/><circle cx="4" cy="18" r="2" fill="#555"/><circle cx="20" cy="6" r="2" fill="#555"/>',
  props: '<rect x="4" y="3" width="16" height="18" rx="1.5" fill="#fff" stroke="#4d6375"/><path d="M8 8h8M8 12h8M8 16h5" stroke="#4d6375"/>',
  catalog: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" fill="#e5f1fb" stroke="#2f6db5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" stroke="#3f8422" stroke-width="2" fill="none"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" stroke="#3f8422" stroke-width="2" fill="none"/>',
};
const ic = (n, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.4" ${extra}>${ICONS[n] || ''}</svg>`;
const devIcon = d => { const k = CAT[d.cat].kind; if (k === 'sensor' && CAT[d.cat].din) return 'system'; return k === 'sensor' ? 'sensor' : k === 'actuator' ? 'actuator' : k === 'load' ? 'load' : 'system'; };
const spIcon = s => ({ building: 'building', floor: 'floor', room: 'room', dist: 'dist', corridor: 'room' }[s.type]);
const E = U.esc;

/* ------------------------------- App state ------------------------------- */
const A = {
  screen: 'home', homeTab: 'story', chapSel: 0, tChap: 33, lessonSel: 0,
  p: null, sandboxId: null, level: null, lvData: null,
  view: 'buildings', sel: null, devTab: 'objects', paramPage: 0, rightTab: 'props', missionOpen: true,
  ribbon: 'home', bottomOpen: true, bottomTab: 'monitor', monitorOn: true, monitor: [], msgs: [], tgCount: 0,
  wireColor: 'red', pend: null, catSearch: '', open: new Set(), seen: new Set(), revealed: new Set(),
  mistakes: 0, hints: 0, done: false, objDone: [], waitProg: null, busy: null, modal: null, quiz: null,
};
const SAVE_KEY = 'knxa_save_v1', PROJ_KEY = 'knxa_projects_v1';
/* a second copy of the saved data that survives a sudden close: the browser keeps the newest localStorage
   changes in memory for a few seconds. Android app: a file, written at once; PC / web: IndexedDB. At start the
   newer of the two copies is used. */
const DUR = {
  KEYS: [SAVE_KEY, PROJ_KEY, 'knxa_session_v1'],
  and: () => !!(window.KNXAndroid && window.KNXAndroid.backupWrite),
  /* time of the local copy: 0 = none; data without a time (older app versions, written from outside) always wins */
  tOf: k => { try { return localStorage.getItem(k) === null ? 0 : +(localStorage.getItem(k + '@t') || Infinity); } catch (e) { return Infinity; } },
  db: null, ready: false, restoring: false, queue: {},
  open() {
    if (DUR.db || !window.indexedDB) return DUR.db || Promise.reject(new Error('no IndexedDB'));
    return (DUR.db = new Promise((ok, no) => { const r = indexedDB.open('knxa_backup', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  },
  backup(k, j, t) {
    t = t || Date.now();
    if (DUR.and()) { try { window.KNXAndroid.backupWrite(k, t + '\n' + j); } catch (e) { /* app without backup support */ } return; }
    if (!DUR.ready) { DUR.queue[k] = { t, j }; return; }   // until the backup was checked at start
    DUR.open().then(db => db.transaction('kv', 'readwrite').objectStore('kv').put({ t, j }, k)).catch(() => {});
  },
  apply(k, t, j) { try { if (j) localStorage.setItem(k, j); else localStorage.removeItem(k); localStorage.setItem(k + '@t', String(t)); } catch (e) { /* storage unavailable */ } },
  /* Android: synchronous, before the progress is read */
  restoreSync() {
    if (!DUR.and() || !window.KNXAndroid.backupRead) return;
    for (const k of DUR.KEYS) { try { const b = window.KNXAndroid.backupRead(k) || '', i = b.indexOf('\n'); if (i < 1) continue; const t = +b.slice(0, i); if (t > DUR.tOf(k)) DUR.apply(k, t, b.slice(i + 1)); } catch (e) { /* no backup */ } }
  },
  /* PC / web: IndexedDB is asynchronous – if it holds newer data, take it and start again once */
  restoreAsync() {
    const go = () => { DUR.ready = true; const q = DUR.queue; DUR.queue = {}; for (const k in q) DUR.backup(k, q[k].j, q[k].t); };
    if (DUR.and() || !window.indexedDB) return go();
    DUR.open().then(db => new Promise(ok => { const st = db.transaction('kv').objectStore('kv'), out = {}; let left = DUR.KEYS.length; for (const k of DUR.KEYS) { const r = st.get(k); r.onsuccess = () => { out[k] = r.result; if (!--left) ok(out); }; r.onerror = () => { if (!--left) ok(out); }; } })).then(out => {
      let newer = false;
      let again = false; try { again = sessionStorage.getItem('knxa_restored') === '1'; sessionStorage.removeItem('knxa_restored'); } catch (e) { /* no sessionStorage */ }
      if (!again) for (const k of DUR.KEYS) { const x = out[k]; if (x && x.t > DUR.t0[k]) { DUR.apply(k, x.t, x.j); newer = true; } }   // compared with the data this page started with
      if (newer && !again) { DUR.restoring = true; try { sessionStorage.setItem('knxa_restored', '1'); } catch (e) { /* no sessionStorage */ } location.reload(); return; }
      go();
    }).catch(go);
  },
};
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) {
    if (DUR.restoring) return;   // the page is about to restart with the restored data
    const j = JSON.stringify(v), t = Date.now();
    try { localStorage.setItem(k, j); localStorage.setItem(k + '@t', String(t)); } catch (e) { /* storage unavailable */ }
    if (DUR.KEYS.includes(k)) DUR.backup(k, j, t);
  },
};
DUR.restoreSync();
DUR.t0 = Object.fromEntries(DUR.KEYS.map(k => [k, DUR.tOf(k)]));
let SAVE = store.get(SAVE_KEY, { levels: {}, intro: {}, unlockAll: false, name: '' });
function migrateSave(S) {
  // v2 inserted chapter 2 "Building the Building": shift old progress of level 101+ by 100 levels
  if ((S.v || 1) < 2) {
    const lv = {}; for (const n in S.levels) lv[+n > 100 ? +n + 100 : +n] = S.levels[n];
    const intro = {}; for (const c in S.intro) intro[+c >= 2 ? +c + 1 : +c] = S.intro[c];
    S.levels = lv; S.intro = intro; S.v = 2;
  }
  // v3: "Unlock all levels" now needs the teacher password – earlier unlocks are reset
  if ((S.v || 1) < 3) { S.unlockAll = false; S.v = 3; }
  // v4: 1000 work orders per difficulty instead of 250 – Medium and Advanced work orders got new numbers
  if ((S.v || 1) < 4) { woMigrate(S.levels || {}); S.v = 4; }
  S.recentQ = S.recentQ || [];
  S.inst = S.inst || {};
  return S;
}
SAVE = migrateSave(SAVE);
DUR.restoreAsync();
if (SAVE.course > 0) A.chapSel = Math.min(2, SAVE.course) * 11;
QUIZ.recent.push(...SAVE.recentQ);
const persist = () => { SAVE.recentQ = QUIZ.recent.slice(-200); store.set(SAVE_KEY, SAVE); };

/* ------------------------------ Feedback --------------------------------- */
function toast(text, kind = 'info', ms = 3800) {
  let box = document.querySelector('.toasts');
  if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
  const t = document.createElement('div'); t.className = 'toast ' + kind; t.innerHTML = text; box.appendChild(t);
  setTimeout(() => t.remove(), ms);
}
function msg(text, kind = '') { A.msgs.unshift({ t: new Date().toLocaleTimeString(), text, kind }); A.msgs.length = Math.min(A.msgs.length, 300); }
function err(text) { A.mistakes++; msg(text, 'err'); toast(text, 'err', 6000); }
function modal(title, body, buttons = [{ label: 'OK', act: 'closeModal', pri: true }], opts = {}) { A.modal = { title, body, buttons, wide: opts.wide, locked: !!opts.locked }; render(); setTimeout(() => { const f = document.querySelector('.dlg [autofocus]'), a = document.activeElement; if (f && !(a && a !== f && a.closest && a.closest('.dlg') && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName))) f.focus(); }, 30); }   // never steal focus from a field the user already went to
const val = id => { const e = document.getElementById(id); return e ? e.value : ''; };

/* ------------------------------ Rendering -------------------------------- */
function render() {
  const keep = {};
  document.querySelectorAll('[data-sk]').forEach(e => keep[e.dataset.sk] = [e.scrollTop, e.scrollLeft]);
  /* a redraw while the same dialog stays open keeps what was typed in it */
  const dlgVals = {};
  if (A.modal && render._modal === A.modal) document.querySelectorAll('.dlg [id]').forEach(e => { if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) && e.type !== 'file') dlgVals[e.id] = [e.value, e.checked]; });
  const focusId = document.activeElement && document.activeElement.closest && document.activeElement.closest('.dlg') ? document.activeElement.id : '';
  let html = '', over = '';
  if (A.screen !== 'fp' && typeof FP !== 'undefined' && FP.active) FP.stop();
  if (A.screen === 'home') html = shell(homeHTML(), true);
  else if (A.screen === 'quiz') html = shell(quizHTML(), true);
  else if (A.screen === 'work') html = workHTML();
  if (A.modal) over += `<div class="veil"><div class="dlg" style="${A.modal.wide ? 'max-width:860px;width:860px' : ''}"><div class="dh">${A.modal.title}<span class="sp"></span>${A.modal.locked ? '' : '<span style="cursor:pointer" data-act="closeModal">✕</span>'}</div><div class="db">${A.modal.body}</div><div class="df">${A.modal.buttons.map(b => `<button class="btn ${b.pri ? 'pri' : ''}" data-act="${b.act}" ${b.arg ? `data-arg="${E(b.arg)}"` : ''}>${b.label}</button>`).join('')}</div></div></div>`;
  if (A.waitProg) { const d = P.dev(A.p, A.waitProg); over += `<div class="waitbar"><div class="led on"></div><div><b>Waiting for programming button…</b><br>Press the programming button on <b>${E(d && d.name)}</b> (in the Cabinet, Simulator or Properties panel).</div><button class="btn" data-act="cancelWait">Cancel</button></div>`; }
  if (A.screen === 'fp') FP.render(); else document.getElementById('app').innerHTML = html;
  document.getElementById('overlayHost').innerHTML = over;
  for (const id in dlgVals) { const e = document.getElementById(id); if (e && e.closest('.dlg')) { e.value = dlgVals[id][0]; if (e.type === 'checkbox' || e.type === 'radio') e.checked = dlgVals[id][1]; } }
  if (focusId && Object.keys(dlgVals).length) { const f = document.getElementById(focusId); if (f) f.focus(); }
  if (Object.keys(dlgVals).length && document.getElementById('spPrev') && typeof ACT !== 'undefined' && ACT.spPreview) ACT.spPreview();   // previews follow the kept values
  render._modal = A.modal;
  document.querySelectorAll('[data-sk]').forEach(e => { const k = keep[e.dataset.sk]; if (k) { e.scrollTop = k[0]; e.scrollLeft = k[1]; } });
  if (A.screen === 'work' && A.view === 'cabinet') requestAnimationFrame(drawWires);
}
function shell(inner, home) {
  return `<div class="shell" style="grid-template-rows:34px 1fr 24px"><div class="titlebar"><div class="logo">KA</div>${THEME.btn('tb-btn')}${typeof ORIENT !== 'undefined' ? ORIENT.btn('tb-btn') : ''}<span class="app">KNX Academy</span><span class="proj">— Training Engineering Tool</span><span class="sp"></span><span style="font-size:12px;color:#9fb0bf">${E(SAVE.name || '')}</span></div>${inner}<div class="statusbar"><span>KNX Academy ${E(APP_VERSION)} · ${3 * COURSE_LEVELS} course + ${TROUBLE_TOTAL} troubleshooting + ${WO_TOTAL} work orders + ${INST_TOTAL} installer levels</span><span class="sp"></span><span>${levelsDone()} + ${instDone()} installer levels completed · ${totalStars()} ★</span></div></div>`;
}
const levelsDone = () => Object.keys(SAVE.levels).length;
const totalStars = () => Object.values(SAVE.levels).reduce((a, b) => a + b, 0);
const chapDone = c => { let n = 0; for (let i = c * 100 + 1; i <= c * 100 + 100; i++) if (SAVE.levels[i]) n++; return n; };
const chapUnlocked = c => SAVE.unlockAll || c % 11 === 0 || chapDone(c - 1) >= 10;   // every course and the troubleshooting track start with an open chapter 1
const chapInfo = c => c >= 33 ? TROUBLE_CHAPTERS[c - 33] : CHAPTERS[c % 11];
const courseDone = i => { let n = 0; for (let x = i * COURSE_LEVELS + 1; x <= (i + 1) * COURSE_LEVELS; x++) if (SAVE.levels[x]) n++; return n; };
const lvUnlocked = n => { if (n > ALL_LEVELS) return woUnlocked(n); const c = Math.floor((n - 1) / 100); if (!chapUnlocked(c)) return false; return SAVE.unlockAll || (n - 1) % 100 === 0 || !!SAVE.levels[n - 1] || !!SAVE.levels[n]; };
const instDone = () => Object.keys(SAVE.inst).length;
const instChapDone = c => { let n = 0; for (let i = c * 100 + 1; i <= c * 100 + 100; i++) if (SAVE.inst[i]) n++; return n; };
const instChapUnlocked = c => SAVE.unlockAll || c === 0 || instChapDone(c - 1) >= 10;
const instUnlocked = n => { const c = Math.floor((n - 1) / 100); if (!instChapUnlocked(c)) return false; return SAVE.unlockAll || (n - 1) % 100 === 0 || !!SAVE.inst[n - 1] || !!SAVE.inst[n]; };
const rank = () => RANKS[Math.min(RANKS.length - 1, Math.floor(levelsDone() / 100))];

/* --------------------------------- Home ---------------------------------- */
function homeHTML() {
  const tabs = [['story', 'story', 'Story Mode'], ['trouble', 'diag', 'Troubleshooting'], ['orders', 'cabinet', 'Work Orders'], ['theory', 'hint', 'Theory'], ['installer', 'cabinet', 'Installer Mode (3D)'], ['practice', 'practice', 'Free Practice'], ['catalog', 'catalog', 'Product Catalog'], ['handbook', 'book', 'KNX Handbook'], ['profile', 'profile', 'Profile & Progress'], ['settings', 'settings', 'Settings']];
  let main = '';
  if (A.homeTab === 'story') main = storyHTML();
  if (A.homeTab === 'trouble') main = troubleHTML();
  if (A.homeTab === 'orders') main = ordersHTML();
  if (A.homeTab === 'theory') main = theoryHTML();
  if (A.homeTab === 'installer') main = installerHTML();
  if (A.homeTab === 'practice') main = practiceHTML();
  if (A.homeTab === 'handbook') main = handbookHTML();
  if (A.homeTab === 'catalog') main = typeof productCatalogHTML === 'function' ? productCatalogHTML() : '';
  if (A.homeTab === 'profile') main = profileHTML();
  if (A.homeTab === 'settings') main = settingsHTML();
  return `<div class="home"><div class="hnav">${tabs.map(t => `<div class="hi ${A.homeTab === t[0] ? 'on' : ''}" data-act="homeTab" data-arg="${t[0]}">${ic(t[1])}${t[2]}</div>`).join('')}<div class="rank">Rank<b>${rank()}</b>${levelsDone()} / ${GRAND_TOTAL} levels · ${totalStars()} ★</div></div><div class="hmain" data-sk="home">${main}</div></div>`;
}
/* chapter overview + level grid, shared by the three courses and the troubleshooting track (c = global chapter 0–43) */
function chapterPage(c, chs, first, label, selAct) {
  const ch = chapInfo(c), who = CAST[ch.who], b = c * 100;
  let next = 0; for (let n = b + 1; n <= b + 100; n++) if (!SAVE.levels[n] && lvUnlocked(n)) { next = n; break; }
  const grid = [];
  for (let n = b + 1; n <= b + 100; n++) {
    const st = SAVE.levels[n], un = lvUnlocked(n), k = (n - 1) % 100, t = levelType(n).split(':')[0], tn = c >= 33 ? ch.title : TYPE_NAMES[t];
    grid.push(`<div class="lv ${st ? 'done' : ''} ${un ? '' : 'locked'} ${k % 10 === 9 ? 'ms' : ''} ${n === next ? 'cur' : ''}" ${un ? `data-act="startLevel" data-arg="${n}"` : ''} title="Level ${k + 1} – ${tn}">${k + 1}<span class="lt">${un ? (c >= 33 ? (k < 15 ? 'Easy' : k < 50 ? 'Service' : k < 70 ? 'Tricky' : 'Expert') : TYPE_NAMES[t].split(' ')[0]) : '🔒'}</span><span class="stars">${st ? '★'.repeat(st) + '☆'.repeat(3 - st) : ''}</span></div>`);
  }
  return `<div class="chapters">${chs.map((x, i) => { const ci = first + i, dn = chapDone(ci), un = chapUnlocked(ci); return `<div class="chap ${c === ci ? 'on' : ''} ${un ? '' : 'locked'}" data-act="${selAct}" data-arg="${ci}"><div class="cn">${label} ${x.n} ${un ? '' : '🔒'}</div><div class="ct">${x.title}</div><div class="cs">${x.sub}</div><div class="cbar"><i style="width:${dn}%"></i></div><span class="cst">${dn}/100</span></div>`; }).join('')}</div>
  <div class="storybox"><div class="av" style="background:${who.col}">${who.av}</div><div><b>${who.name}</b> <span style="color:var(--tx3)">· ${who.role}</span><div style="margin-top:4px">${ch.intro}</div>${next ? `<div style="margin-top:10px"><button class="btn pri" data-act="startLevel" data-arg="${next}">▶ Continue: Level ${(next - 1) % 100 + 1}</button> <button class="btn" data-act="lesson" data-arg="${ch.lesson}">${'📖'} Read the lesson</button></div>` : ''}</div></div>
  <h3 style="margin:6px 0 10px">${label} ${ch.n}: ${ch.title}</h3>${chapUnlocked(c) ? `<div class="lvgrid">${grid.join('')}</div>` : `<div class="card">🔒 Complete 10 levels of ${label.toLowerCase()} ${ch.n - 1} to unlock this one (or enable <i>Unlock all levels</i> in Settings).</div>`}`;
}
function storyHTML() {
  if (A.chapSel >= 33) A.chapSel = 0;
  const course = Math.floor(A.chapSel / 11), C = COURSES[course];
  const upd = UPD.state.status === 'available' && UPD.state.info ? `<div class="card" style="border-color:#a9d18e;background:#f2f9ee;display:flex;gap:10px;align-items:center"><b>↑ Update available: version ${E(UPD.state.info.version)}</b><span style="flex:1;color:var(--tx3)">You have ${E(APP_VERSION)}</span><button class="btn pri" data-act="updDialog">Details</button></div>` : '';
  const inst = typeof PWA !== 'undefined' && PWA.web && !PWA.framed && !PWA.standalone() ? `<div class="card" style="display:flex;gap:10px;align-items:center;border-color:#9cc5ea;background:#eef6fd"><span style="font-size:22px">📱</span><div style="flex:1"><b>Install KNX Academy on this device</b><br><span style="font-size:12px;color:var(--tx3)">Opens full-screen from its own icon and works offline.</span></div><button class="btn pri" data-act="pwaInstall">Install</button></div>` : '';
  const tabs = `<div class="courses">${COURSES.map((x, i) => `<div class="course ${i === course ? 'on' : ''}" data-act="courseSel" data-arg="${i}"><b>${['🟢', '🟠', '🔴'][i]} ${x.name}</b><span>${courseDone(i)} / ${COURSE_LEVELS} levels</span></div>`).join('')}</div>`;
  return `${upd}${inst}<h1>Story Mode <span style="font-weight:400;color:var(--tx2)">– ${C.name}</span></h1>${tabs}<p class="lead"><span>${C.sub}</span> ${COURSE_LEVELS} levels in ${CHAPTERS.length} chapters${course ? ' – the same chapters and the same number of theory questions as the Starter course, but harder' : ''}. A chapter unlocks after completing 10 levels of the previous one.</p>
  ${chapterPage(A.chapSel, CHAPTERS, course * 11, 'Chapter', 'chapSel')}`;
}
function troubleHTML() {
  if (!(A.tChap >= 33)) A.tChap = 33;
  const done = courseDone(3);
  return `<h1>Troubleshooting</h1><p class="lead">Service calls: every level starts from a working installation that somebody broke. Find the faults with the Cabinet, the Group Monitor, the Topology and the download columns – and fix them. The same ${TROUBLE_CHAPTERS.length} subjects as the chapters of the courses, ${TROUBLE_TOTAL} levels; each subject gets harder from level 1 to 100: more faults, bigger installations, subtler faults and fewer free hints. <b>${done} / ${TROUBLE_TOTAL}</b> solved.</p>
  ${chapterPage(A.tChap, TROUBLE_CHAPTERS, 33, 'Subject', 'tChapSel')}`;
}
function installerHTML() {
  const c = A.instChap || 0, ch = INST_CHAPTERS[c], who = CAST[ch.who];
  let next = 0; for (let n = c * 100 + 1; n <= c * 100 + 100; n++) if (!SAVE.inst[n] && instUnlocked(n)) { next = n; break; }
  const grid = [];
  for (let n = c * 100 + 1; n <= c * 100 + 100; n++) {
    const st = SAVE.inst[n], un = instUnlocked(n), k = (n - 1) % 100, lv = getInstLevel(n);
    grid.push(`<div class="lv ${st ? 'done' : ''} ${un ? '' : 'locked'} ${k % 10 === 9 ? 'ms' : ''} ${n === next ? 'cur' : ''}" ${un ? `data-act="startInst" data-arg="${n}"` : ''} title="Installer level ${n} – ${lv.typeName}">${k + 1}<span class="lt">${un ? lv.typeName.split(' ')[0] : '🔒'}</span><span class="stars">${st ? '★'.repeat(st) + '☆'.repeat(3 - st) : ''}</span></div>`);
  }
  return `<h1>Installer Mode <span style="font-weight:400;color:var(--tx3)">– first person 3D</span></h1><p class="lead">Walk through the building site yourself. Work through each customer order from A to Z: mount distribution boards and DIN rails, snap devices on, mount push buttons, sensors and lamps, pull KNX bus and NYM cables, connect every core, measure and hand over. ${INST_TOTAL} levels in ${INST_CHAPTERS.length} chapters.</p>
  <div class="card" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;font-size:12.5px"><div><b>WASD</b> walk · <b>Mouse</b> look · <b>Shift</b> run</div><div><b>E</b> use tool · <b>Q</b> remove · <b>F</b> open terminals</div><div><b>1</b> hand · <b>2</b> multimeter · <b>3/4/5</b> cables · <b>6</b> screwdriver · <b>7</b> item</div><div><b>B</b> van · <b>Tab</b> customer order · <b>M</b> task list · <b>Esc</b> mouse</div></div>
  <div class="chapters">${INST_CHAPTERS.map((x, i) => { const dn = instChapDone(i), un = instChapUnlocked(i); return `<div class="chap ${c === i ? 'on' : ''} ${un ? '' : 'locked'}" data-act="instChap" data-arg="${i}"><div class="cn">Installer ${x.n} ${un ? '' : '🔒'}</div><div class="ct">${x.title}</div><div class="cs">${x.sub}</div><div class="cbar"><i style="width:${dn}%"></i></div><span class="cst">${dn}/100</span></div>`; }).join('')}</div>
  <div class="storybox"><div class="av" style="background:${who.col}">${who.av}</div><div><b>${who.name}</b> <span style="color:var(--tx3)">· ${who.role}</span><div style="margin-top:4px">${ch.intro}</div>${next ? `<div style="margin-top:10px"><button class="btn pri" data-act="startInst" data-arg="${next}">▶ Start: Level ${(next - 1) % 100 + 1}</button> <button class="btn" data-act="lesson" data-arg="install">📖 On site: cabinets, cables and PE</button></div>` : ''}</div></div>
  <h3 style="margin:6px 0 10px">Installer chapter ${ch.n}: ${ch.title}</h3>${instChapUnlocked(c) ? `<div class="lvgrid">${grid.join('')}</div>` : `<div class="card">🔒 Complete 10 levels of the previous installer chapter to unlock this one.</div>`}`;
}
function practiceHTML() {
  const pr = store.get(PROJ_KEY, {});
  const rows = Object.entries(pr).sort((a, b) => b[1].updated - a[1].updated).map(([id, x]) => `<tr><td>${ic('building', 'width=16 height=16')} <b>${E(x.name)}</b></td><td>${new Date(x.updated).toLocaleString()}</td><td>${x.data.devices.length}</td><td>${x.data.gas.length}</td><td><button class="btn sm pri" data-act="openProj" data-arg="${id}">Open</button> <button class="btn sm" data-act="openProj3d" data-arg="${id}" title="Install this project in first person 3D">🧱 3D</button> <button class="btn sm" data-act="exportProj" data-arg="${id}">Export</button> <button class="btn sm dang" data-act="delProj" data-arg="${id}">Delete</button></td></tr>`).join('');
  return `<h1>Free Practice – Projects</h1><p class="lead">Build your own installation from scratch with the full catalog. Everything you learn in story mode works here, including wiring, programming and the building simulator. Projects are saved automatically.</p>
  <div class="card" style="display:flex;gap:10px;align-items:center"><button class="btn pri" data-act="newProj">＋ New project</button><button class="btn" data-act="demoProj">Open demo project (fully working house)</button><span style="font-size:12px;color:var(--tx3)">Every project can also be installed in first person: <b>🧱 3D</b> or <b>3D Installer</b> in the ETS menu.</span><label class="btn">Import project (.knxa.json)<input type="file" accept=".json" style="display:none" data-chg="importProj"></label><label class="btn" title="Open a real ETS5 / ETS6 project as a sandbox">Import ETS project (.knxproj)<input type="file" accept=".knxproj" style="display:none" data-chg="importKnxproj"></label></div>
  <div class="card" style="padding:0">${rows ? `<table class="grid"><tr><th>Name</th><th>Last modified</th><th>Devices</th><th>Group addresses</th><th></th></tr>${rows}</table>` : '<div class="empty">No projects yet. Create a new one!</div>'}</div>`;
}
/* the questions of the theory bank that belong to a handbook chapter (all of them are shown somewhere) */
let QTPL = null;
function lessonQuestionsHTML(id) {
  QTPL = QTPL || QUIZ.templates();
  const ids = new Set(LESSONS.map(l => l.id));
  const qs = QTPL.filter(x => (ids.has(x.lesson) ? x.lesson : 'intro') === id);
  if (!qs.length) return '';
  return `<details class="lq"><summary>📝 Questions about this chapter (${qs.length}) – as asked in the theory tests</summary><ol>${qs.map(x => `<li data-qk="${x.key}"><div class="lqq">${x.q}${x.varying ? ' <span class="sub">(example – the numbers change in the tests)</span>' : ''}</div><div class="lqa">✓ ${x.right}</div><div class="lqe">${x.explain}</div></li>`).join('')}</ol></details>`;
}
function handbookHTML() {
  const l = LESSONS[A.lessonSel];
  return `<h1>KNX Handbook</h1><p class="lead">All theory you need for the levels and for the real world.</p><div style="display:grid;grid-template-columns:260px 1fr;gap:16px"><div class="card llist" style="padding:6px">${LESSONS.map((x, i) => `<div class="li ${i === A.lessonSel ? 'on' : ''}" data-act="lessonSel" data-arg="${i}">${x.title}</div>`).join('')}</div><div class="card lesson"><h2>${l.title}</h2>${l.body}${lessonQuestionsHTML(l.id)}</div></div>`;
}
function profileHTML() {
  const done = levelsDone(), types = {};
  for (const n in SAVE.levels) { const t = levelType(+n).split(':')[0]; types[t] = (types[t] || 0) + 1; }
  const certs = [...COURSES.map((x, i) => [x.name, (i + 1) * COURSE_LEVELS, ['KNX Master Integrator', 'KNX Senior Integrator', 'KNX Expert Integrator'][i]]), ['Troubleshooting', ALL_LEVELS, 'KNX Master Troubleshooter']].filter(x => SAVE.levels[x[1]]);
  const row = (name, i) => { const dn = courseDone(i); return `<tr><td><b>${name}</b></td><td style="width:50%"><div class="cbar" style="height:7px;background:#e7ebee;border-radius:4px;overflow:hidden"><i style="display:block;height:100%;width:${dn / COURSE_LEVELS * 100}%;background:var(--acc)"></i></div></td><td>${dn} / ${COURSE_LEVELS}</td></tr>`; };
  return `<h1>Profile & Progress</h1><p class="lead">Your current rank: <b>${rank()}</b></p>
  <div class="stats"><div class="stat"><b>${done}</b><span>levels completed of ${GRAND_TOTAL}</span></div><div class="stat"><b>${totalStars()}</b><span>stars of ${GRAND_TOTAL * 3}</span></div><div class="stat"><b>${Array.from({ length: 44 }, (_, i) => i).filter(i => chapDone(i) === 100).length}</b><span>chapters completed</span></div><div class="stat"><b>${Math.round(done / GRAND_TOTAL * 100)} %</b><span>total progress</span></div></div>
  <div class="card"><b>Courses</b><table class="grid" style="margin-top:6px">${COURSES.map((x, i) => row(x.name, i)).join('')}${row('Troubleshooting', 3)}${WO_DIFFS.map((x, i) => { const dn = woDone(i); return `<tr><td><b>Work orders – ${x.name}</b></td><td style="width:50%"><div class="cbar" style="height:7px;background:#e7ebee;border-radius:4px;overflow:hidden"><i style="display:block;height:100%;width:${dn / WO_PER * 100}%;background:var(--acc)"></i></div></td><td>${dn} / ${WO_PER}</td></tr>`; }).join('')}</table></div>
  <div class="stats"><div class="stat"><b>${instDone()}</b><span>installer levels (3D) of ${INST_TOTAL}</span></div><div class="stat"><b>${Object.values(SAVE.inst).reduce((a, b) => a + b, 0)}</b><span>installer stars</span></div><div class="stat"><b>${INST_CHAPTERS.filter((_, i) => instChapDone(i) === 100).length}</b><span>installer chapters done</span></div><div class="stat"><b>${Object.keys(CAT).length}</b><span>products in the catalog</span></div></div>
  <div class="card"><b>Skills</b><table class="grid" style="margin-top:6px">${Object.entries(TYPE_NAMES).map(([k, v]) => `<tr><td>${v}</td><td style="width:60%"><div class="cbar" style="height:7px;background:#e7ebee;border-radius:4px;overflow:hidden"><i style="display:block;height:100%;width:${Math.min(100, (types[k] || 0) / (k === 'trouble' ? 11 : 3))}%;background:var(--acc)"></i></div></td><td>${types[k] || 0}</td></tr>`).join('')}</table></div>
  ${certs.map(([course, , title]) => `<div class="cert"><div>VOLTARA INSTALLATIONS · KNX ACADEMY</div><h2>Certificate of Mastery – ${course}</h2><p>This certifies that <b>${E(SAVE.name || 'the trainee')}</b> has completed the ${course.toLowerCase()} and earned the title</p><h2>${title}</h2><p>Signed: Ivo de Wit, examiner</p></div>`).join('')}${certs.length < 4 ? `<div class="card">🎓 Complete the final exam (level 100 of chapter 11) of a course – or the last level of Troubleshooting – to receive its <b>certificate</b>.</div>` : ''}`;
}
const langPicker = () => `<div class="langs" data-noi18n>${I18N.LANGS.map(([k, n, f]) => `<button class="btn sm ${I18N.lang === k ? 'on' : ''}" data-act="setLang" data-arg="${k}">${f} ${n}</button>`).join('')}</div>`;
function settingsHTML() {
  return `<h1>Settings</h1><div class="card"><b>Language</b><p>The language of the menus, levels and explanations. Names in projects (devices, rooms) stay as they are.</p>${langPicker()}</div><div class="card"><div class="frm" style="max-width:520px"><label>Your name</label><input type="text" value="${E(SAVE.name)}" data-chg="setName" placeholder="Shown on your certificate"><label>Unlock all levels</label><div>${SAVE.unlockAll ? `<span class="badge ok">🔓 unlocked (teacher mode)</span> <button class="btn sm" data-act="unlockOff">Lock again</button>` : `<button class="btn sm" data-act="unlockDlg">🔒 Unlock all levels…</button> <span style="font-size:12px;color:var(--tx3)">password required</span>`} <button class="btn sm" data-act="pwChangeDlg">Change password</button></div></div></div>
  ${typeof ORIENT !== 'undefined' && ORIENT.can() ? `<div class="card"><b>Screen</b><p>How the app turns with the phone. The ⟳ button at the top switches quickly.</p>${[['auto', 'Auto (turns with the phone)'], ['landscape', 'Landscape (horizontal)'], ['portrait', 'Portrait (upright)']].map(([k, t]) => `<label style="display:block;margin:4px 0"><input type="radio" name="orient" ${ORIENT.get() === k ? 'checked' : ''} data-act="orientSet" data-arg="${k}"> ${t}</label>`).join('')}</div>` : ''}${THEME.card()}<div class="card"><b>Progress</b><p>Your progress is stored on this ${window.KNXAndroid ? 'phone' : 'device'}. Sync it between the PC and the Android app – both keep the best of both.${SAVE.lastSync ? ` <span class="sub">Last sync: ${new Date(SAVE.lastSync.at).toLocaleString()} (${E(SAVE.lastSync.with)})</span>` : ''}</p><button class="btn pri" data-act="syncOpen">⇄ ${window.KNXAndroid ? 'Sync with PC' : 'Sync with phone'}</button> <button class="btn" data-act="exportSave">💾 Save sync file</button> <label class="btn">📂 Open sync file<input type="file" accept=".json,application/json" style="display:none" data-chg="importSave"></label> <button class="btn dang" data-act="resetSave">Reset all progress</button></div>
  <div class="card"><b>Updates</b><p>Installed version: <b>${E(APP_VERSION)}</b> · ${UPD.statusText()}</p><label style="display:block;margin-bottom:8px"><input type="checkbox" ${SAVE.autoUpdate !== false ? 'checked' : ''} data-chg="autoUpdate"> Check for updates automatically when KNX Academy starts</label><button class="btn pri" data-act="updCheck">⟳ Check for updates now</button>${UPD.state.status === 'available' ? ' <button class="btn" data-act="updDialog">Show update</button>' : ''}${SAVE.skipVersion ? ` <button class="btn sm" data-act="updUnskip">Stop skipping version ${E(SAVE.skipVersion)}</button>` : ''}<p style="font-size:12px;color:var(--tx3);margin-bottom:0">Required updates published by the maintainer are installed automatically when the app starts.</p></div>
  <div class="card"><b>About</b><p>KNX Academy is a training simulator for learning KNX installation and engineering. It is not affiliated with the KNX Association. "KNX" is used to describe the standard being taught.</p></div>`;
}

/* -------------------------------- Quiz ----------------------------------- */
function quizHTML() {
  const Q = A.quiz, q = Q.qs[Q.i];
  const prog = Q.qs.map((_, i) => `<i class="${i < Q.i ? (Q.first[i] ? 'ok' : 'bad') : i === Q.i ? 'cur' : ''}"></i>`).join('');
  return `<div style="overflow:auto" data-sk="quiz"><div class="quiz"><div class="qh"><b>${E(Q.lv.title)}</b><span class="sp"></span><div class="qprog">${prog}</div><button class="btn sm" data-act="quitLevel">Exit</button></div><div class="qb"><div style="color:var(--tx3);margin-bottom:6px">Question ${Q.i + 1} of ${Q.qs.length}</div><div class="qq">${q.q}</div>${q.choices.map((c, i) => `<button class="ch ${Q.state[i] || ''}" data-act="answer" data-arg="${i}" ${Q.solved || Q.state[i] ? 'disabled' : ''}>${String.fromCharCode(65 + i)}. ${c}</button>`).join('')}${Q.feedback ? `<div class="ex">${Q.feedback} <a href="#" data-act="lesson" data-arg="${q.lesson}">Read lesson</a></div>` : ''}${Q.solved ? `<div style="text-align:right;margin-top:14px"><button class="btn pri" data-act="nextQ" autofocus>${Q.i + 1 < Q.qs.length ? 'Next question ▶' : 'Finish ✓'}</button></div>` : ''}</div></div></div>`;
}

/* ------------------------------ Workspace -------------------------------- */
const VIEWS = [['buildings', 'building', 'Buildings'], ['topology', 'topo', 'Topology'], ['groups', 'ga', 'Group Addresses'], ['cabinet', 'cabinet', 'Cabinet & Wiring'], ['sim', 'sim', 'Building Simulator']];
function workHTML() {
  const p = A.p;
  LAY.prepare();
  return `<div class="shell"><div class="titlebar"><div class="logo">KA</div>${THEME.btn('tb-btn')}${typeof ORIENT !== 'undefined' ? ORIENT.btn('tb-btn') : ''}<span class="app">KNX Academy</span><span class="proj">— ${E(p.name)}${A.level ? ' · Level ' + A.level.n : ' · Free practice'}</span><span class="sp"></span><div class="busconn ${p.connection ? 'on' : ''}" data-act="busConn"><span class="dot"></span>Bus: ${p.connection ? E(p.connection) : 'not connected'}</div>${!A.level ? '<button class="tb-btn tb-3d" data-act="fp3d" title="Install this project in first person 3D">🏗 3D Installer</button>' : ''}<button class="tb-btn" data-act="goHome">⌂ Overview</button></div>
  <div>${menubar()}${ribbon()}</div>
  ${LAY.mainHTML(`<div class="center">${LAY.panesHTML()}${bottomDock()}</div>`)}
  <div class="statusbar"><span>${A.level ? `Level ${A.level.n} · ${E(A.level.typeName)} · mistakes: ${A.mistakes} · hints: ${A.hints}` : 'Free practice – autosaved'}</span><span class="sp"></span>${A.busy ? `<span>${E(A.busy.text)}</span><div class="pbar"><i id="pbar" style="width:${A.busy.pct}%"></i></div>` : '<span>Ready</span>'}<span>${p.devices.length} devices · ${p.gas.length} group addresses</span></div></div>`;
}
function menubar() {
  const m = [['home', 'ETS'], ['edit', 'Edit'], ['work', 'Workplace'], ['comm', 'Commissioning'], ['diag', 'Diagnostics'], ['help', 'Help']];
  return `<div class="menubar">${m.map(x => `<div class="mt ${A.ribbon === x[0] ? 'on' : ''}" data-act="ribbon" data-arg="${x[0]}">${x[1]}</div>`).join('')}</div>`;
}
function rbtn(act, icon, label, opts = {}) { return `<button class="rb ${opts.on ? 'on' : ''}" data-act="${act}" ${opts.arg ? `data-arg="${opts.arg}"` : ''} ${opts.dis ? 'disabled' : ''} title="${E(opts.title || label)}">${ic(icon)}<span>${label}</span></button>`; }
function rgroup(label, btns) { return `<div class="rgroup"><div class="rbtns">${btns.join('')}</div><div class="rlabel">${label}</div></div>`; }
function ribbon() {
  const s = A.psel, dev = s && s.t === 'dev' ? P.dev(A.p, s.id) : null, bus = dev && CAT[dev.cat].bus;
  let g = [];
  if (A.ribbon === 'work') g = LAY.ribbon();
  if (A.ribbon === 'home') g = [
    rgroup('Overview', [rbtn('goHome', 'home', 'Overview'), A.level ? rbtn('restartLevel', 'restart', 'Restart level') : rbtn('saveProj', 'save', 'Save'), !A.level ? rbtn('exportCur', 'export', 'Export') : '']),
    !A.level ? rgroup('Installation', [rbtn('fp3d', 'sim', '3D Installer', { title: 'Walk through the building in first person and install this project' })]) : '',
    rgroup('Workplace', VIEWS.map(v => rbtn('view', v[1], v[2].split(' ')[0], { arg: v[0], on: A.view === v[0] }))),
    rgroup('Panels', [rbtn('rightTab', 'props', 'Properties', { arg: 'props', on: A.rightTab === 'props' }), rbtn('rightTab', 'catalog', 'Catalog', { arg: 'catalog', on: A.rightTab === 'catalog' }), rbtn('toggleBottom', 'monitor', 'Group Monitor', { on: A.bottomOpen }), rbtn('layPresets', 'ws', 'Workspaces'), rbtn('paneSplit', 'lay2h', 'Split panel', { arg: 'h' })]),
  ];
  if (A.ribbon === 'edit') g = [
    rgroup('Buildings', [rbtn('addSpace', 'floor', 'Add Floor', { arg: 'floor' }), rbtn('addSpace', 'room', 'Add Room', { arg: 'room' }), rbtn('addSpace', 'dist', 'Add Distrib. Board', { arg: 'dist' })]),
    rgroup('Topology', [rbtn('addArea', 'area', 'Add Area'), rbtn('addLine', 'line', 'Add Line')]),
    rgroup('Group Addresses', [rbtn('addMain', 'main', 'Add Main Group'), rbtn('addMiddle', 'middle', 'Add Middle Group'), rbtn('addGA', 'ga', 'Add Group Address')]),
    rgroup('Selection', [rbtn('rightTab', 'catalog', 'Add Devices', { arg: 'catalog' }), rbtn('deleteSel', 'del', 'Delete', { dis: !s })]),
  ];
  if (A.ribbon === 'comm') g = [
    rgroup('Connection', [rbtn('busConn', 'connect', 'Bus Connection')]),
    rgroup('Download', [rbtn('dlIA', 'dlia', 'Individual Address', { dis: !bus }), rbtn('dlApp', 'dl', 'Application', { dis: !bus }), rbtn('dlFull', 'dl', 'Full (IA + App)', { dis: !bus }), rbtn('dlAll', 'dlall', 'Download All')]),
    rgroup('Device', [rbtn('progBtn', 'prog', 'Prog. Button', { dis: !bus, arg: dev ? dev.id : '' }), rbtn('unload', 'del', 'Unload Device', { dis: !bus })]),
  ];
  if (A.ribbon === 'diag') g = [
    rgroup('Monitor', [rbtn('toggleBottom', 'monitor', 'Group Monitor', { on: A.bottomOpen }), rbtn('clearMon', 'del', 'Clear Monitor')]),
    rgroup('Checks', [rbtn('diagProg', 'prog', 'Programming Mode'), rbtn('diagIA', 'diag', 'Check Individual Address'), rbtn('projCheck', 'check', 'Project Check'), rbtn('wireCheck', 'wire', 'Wiring Check')]),
  ];
  if (A.ribbon === 'help') g = [
    rgroup('Learning', [rbtn('handbook', 'book', 'Handbook'), A.level ? rbtn('hint', 'hint', 'Hint') : '', A.level ? rbtn('showBrief', 'story', 'Mission Briefing') : '']),
    rgroup('Info', [rbtn('shortcuts', 'props', 'How to use')]),
  ];
  return `<div class="ribbon">${g.join('')}</div>`;
}

/* ------------------------------- Trees ----------------------------------- */
function tnode(key, label, icon, { depth = 0, kids = null, sel = false, act = 'sel', arg = '', drop = '', drag = '', sub = '', defOpen = true } = {}) {
  const open = A.open.has(key) ? true : A.open.has('!' + key) ? false : defOpen;
  const tw = kids && kids.length ? `<span class="tw" data-act="tog" data-arg="${key}" data-def="${defOpen ? 1 : 0}">${open ? '▼' : '▶'}</span>` : '<span class="tw"></span>';
  return `<div class="tn ${sel ? 'sel' : ''}" style="padding-left:${4 + depth * 15}px" data-act="${act}" data-arg="${arg}" ${drop ? `data-drop="${drop}"` : ''} ${drag ? `draggable="true" data-drag="${drag}"` : ''}>${tw}${ic(icon)}<span class="tl">${label}</span>${sub ? `<span class="tsub">${sub}</span>` : ''}</div>${open && kids ? kids.join('') : ''}`;
}
const isSel = (t, id) => A.sel && A.sel.t === t && A.sel.id === id;
function buildingTree() {
  const p = A.p;
  const rec = (sp, depth) => {
    const kids = P.children(p, sp.id).map(c => rec(c, depth + 1));
    const devs = p.devices.filter(d => d.space === sp.id).map(d => tnode('d' + d.id, E(d.name), devIcon(d), { depth: depth + 1, sel: isSel('dev', d.id), arg: 'dev:' + d.id, drag: 'dev:' + d.id, sub: d.ia || '' }));
    return tnode('s' + sp.id, E(sp.name), spIcon(sp), { depth, kids: [...kids, ...devs], sel: isSel('space', sp.id), arg: 'space:' + sp.id, drop: 'space:' + sp.id });
  };
  const unplaced = p.devices.filter(d => !d.space || !P.space(p, d.space));
  const roots = p.spaces.filter(s => !s.parent).map(s => rec(s, 1));
  if (unplaced.length) roots.push(tnode('unpl', 'Unplaced devices', 'dist', { depth: 1, kids: unplaced.map(d => tnode('d' + d.id, E(d.name), devIcon(d), { depth: 2, sel: isSel('dev', d.id), arg: 'dev:' + d.id, drag: 'dev:' + d.id })) }));
  return tnode('broot', 'Buildings', 'building', { kids: roots, sel: isSel('broot', ''), arg: 'broot:' });
}
function topoTree() {
  const p = A.p;
  const areas = p.areas.slice().sort((a, b) => a.a - b.a).map(ar => {
    const lines = p.lines.filter(l => l.a === ar.a).sort((a, b) => a.l - b.l).map(l => {
      const id = `${l.a}.${l.l}`;
      const devs = p.devices.filter(d => CAT[d.cat].bus && d.line === id).sort((a, b) => (+(a.ia || '0.0.999').split('.')[2]) - (+(b.ia || '0.0.999').split('.')[2]));
      return tnode('l' + id, `${id} ${E(l.name.replace(/^(Main line|Line) [\d.]+ ?/, '') || l.name)}`, 'line', { depth: 2, sel: isSel('line', id), arg: 'line:' + id, drop: 'line:' + id, kids: devs.map(d => tnode('t' + d.id, `${d.ia ? `<span class="mono">${d.ia}</span> ` : '<span class="mono">-.-.-</span> '}${E(d.name)}`, devIcon(d), { depth: 3, sel: isSel('dev', d.id), arg: 'dev:' + d.id, drag: 'dev:' + d.id })) });
    });
    return tnode('a' + ar.a, `${ar.a} ${E(ar.name)}`, 'area', { depth: 1, kids: lines, sel: isSel('area', ar.a), arg: 'area:' + ar.a });
  });
  const un = p.devices.filter(d => CAT[d.cat].bus && (!d.line || !p.lines.some(l => `${l.a}.${l.l}` === d.line)));
  const kids = [...areas, tnode('unass', `Devices without individual address <b>(${un.length})</b>`, 'dist', { depth: 1, arg: 'unass:', sel: isSel('unass', ''), kids: un.map(d => tnode('u' + d.id, E(d.name), devIcon(d), { depth: 2, sel: isSel('dev', d.id), arg: 'dev:' + d.id, drag: 'dev:' + d.id })) })];
  return tnode('troot', 'Topology', 'topo', { kids, sel: isSel('troot', ''), arg: 'troot:' });
}
function gaTree() {
  const p = A.p;
  const mains = p.mains.slice().sort((a, b) => a.num - b.num).map(m => {
    const mids = p.middles.filter(x => x.main === m.num).sort((a, b) => a.num - b.num).map(mi => {
      const gas = p.gas.filter(g => g.main === m.num && g.middle === mi.num).sort((a, b) => a.sub - b.sub).map(g => tnode('g' + g.id, `<span class="mono">${ADDR.ga(g)}</span> ${E(g.name)}`, 'ga', { depth: 3, sel: isSel('ga', g.id), arg: 'ga:' + g.id, drop: 'ga:' + g.id, sub: P.associations(p, g).length ? '' : '∅' }));
      return tnode(`mi${m.num}/${mi.num}`, `${m.num}/${mi.num} ${E(mi.name)}`, 'middle', { depth: 2, kids: gas, sel: isSel('middle', `${m.num}/${mi.num}`), arg: `middle:${m.num}/${mi.num}` });
    });
    return tnode('m' + m.num, `${m.num} ${E(m.name)}`, 'main', { depth: 1, kids: mids, sel: isSel('main', m.num), arg: 'main:' + m.num });
  });
  return tnode('groot', 'Group Addresses', 'ga', { kids: mains, sel: isSel('groot', ''), arg: 'groot:' });
}

/* ------------------------------ View body -------------------------------- */
function viewBody() {
  if (A.view === 'catalog') return `<div class="viewbody full"><div class="catpane" data-sk="catpane-${A.ap}"><div class="chead" style="padding:0 0 8px;border:0"><h2>${ic('catalog', 'width=20 height=20')} Catalog</h2><span class="sub">${A.psel ? 'New devices go to: <b>' + E(selName(A.psel)) + '</b>' : 'Select a room or line in another panel first'}</span></div>${catalogHTML()}</div></div>`;
  if (A.view === 'cabinet') return `<div class="viewbody full">${cabinetHTML()}</div>`;
  if (A.view === 'sim') return `<div class="viewbody full">${simHTML()}</div>`;
  const tree = A.view === 'buildings' ? buildingTree() : A.view === 'topology' ? topoTree() : gaTree();
  return `<div class="viewbody"><div class="tree" data-sk="tree-${A.view}">${tree}</div><div class="content" ${contentDrop()}>${contentHTML()}</div></div>`;
}
/* the main area accepts products from the catalog and devices: they go to the building part / line that is shown */
function contentDrop() {
  const s = A.sel, p = A.p;
  if (A.view === 'buildings') {
    if (s && s.t === 'space') return `data-drop="space:${s.id}"`;
    if (s && s.t === 'dev') { const d = P.dev(p, s.id); if (d && d.space) return `data-drop="space:${d.space}"`; }
    return 'data-drop="any:"';
  }
  if (A.view === 'topology') {
    if (s && s.t === 'line') return `data-drop="line:${s.id}"`;
    if (s && s.t === 'dev') { const d = P.dev(p, s.id); if (d && d.line) return `data-drop="line:${d.line}"`; }
    return 'data-drop="any:"';
  }
  return '';
}
function statusCells(d) {
  const s = P.status(A.p, d); if (!s) return '<td class="c">–</td>'.repeat(5);
  return ['adr', 'prg', 'par', 'grp', 'cfg'].map(k => `<td class="c ${s[k] ? 'st-ok' : 'st-no'}">${s[k] ? '✓' : '✗'}</td>`).join('');
}
function devTable(list, title, sub) {
  const p = A.p;
  if (!list.length) return `<div class="chead"><h2>${title}</h2><span class="sub">${sub || ''}</span></div><div class="empty drop-hint">No devices here.<br><br>Drag products from the <b>Catalog</b> into this area,<br>or click ＋ in the Catalog.</div>`;
  return `<div class="chead"><h2>${title}</h2><span class="sub">${sub || ''}</span><span class="sp"></span><button class="btn sm" data-act="rightTab" data-arg="catalog">＋ Add devices</button></div><div class="cbody" data-sk="devtable"><table class="grid"><tr><th>Address</th><th>Room</th><th>Name</th><th>Description</th><th>Order Number</th><th>Product</th><th title="Individual address downloaded">Adr</th><th title="Application program downloaded">Prg</th><th title="Parameters downloaded">Par</th><th title="Group addresses downloaded">Grp</th><th title="Configuration / flags downloaded">Cfg</th></tr>${list.map(d => `<tr class="${isSel('dev', d.id) ? 'sel' : ''}" data-act="sel" data-arg="dev:${d.id}" draggable="true" data-drag="dev:${d.id}"><td class="mono">${CAT[d.cat].bus ? (d.ia || '-.-.-') : ''}</td><td>${E((P.space(p, d.space) || {}).name || '')}</td><td>${ic(devIcon(d), 'width=14 height=14 style="vertical-align:-2px"')} ${E(d.name)}</td><td>${E(d.desc)}</td><td class="mono">${CAT[d.cat].order}</td><td>${CAT[d.cat].name}</td>${statusCells(d)}</tr>`).join('')}</table></div>`;
}
function contentHTML() {
  const p = A.p, s = A.sel;
  if (s && s.t === 'dev') { const d = P.dev(p, s.id); if (d) return deviceEditor(d); }
  if (A.view === 'buildings') {
    if (s && s.t === 'space') {
      const sp = P.space(p, s.id); if (!sp) return '';
      const ids = new Set(); const rec = id => { ids.add(id); P.children(p, id).forEach(c => rec(c.id)); }; rec(sp.id);
      return devTable(p.devices.filter(d => ids.has(d.space)), E(sp.name), { building: 'Building', floor: 'Floor', room: 'Room', dist: 'Distribution board', corridor: 'Corridor' }[sp.type]);
    }
    return devTable(p.devices, 'All devices', 'Select a building part on the left');
  }
  if (A.view === 'topology') {
    if (s && s.t === 'line') { const l = p.lines.find(x => `${x.a}.${x.l}` === s.id); return devTable(p.devices.filter(d => CAT[d.cat].bus && d.line === s.id), `Line ${s.id}`, E(l ? l.name : '')); }
    if (s && s.t === 'unass') return devTable(p.devices.filter(d => CAT[d.cat].bus && !d.line), 'Devices without individual address', 'Give them an address in the Properties panel or drag them onto a line');
    if (s && s.t === 'area') return `<div class="chead"><h2>Area ${s.id}</h2><span class="sp"></span><button class="btn sm" data-act="addLine">＋ Add Line</button></div><div class="cbody"><table class="grid"><tr><th>Line</th><th>Name</th><th>Devices</th><th>Power supply</th><th>Coupler</th></tr>${p.lines.filter(l => l.a == s.id).map(l => { const id = `${l.a}.${l.l}`; const ds = p.devices.filter(d => d.line === id); return `<tr data-act="sel" data-arg="line:${id}"><td class="mono">${id}</td><td>${E(l.name)}</td><td>${ds.filter(d => CAT[d.cat].bus).length}</td><td>${p.devices.some(d => CAT[d.cat].psu && d.line === id) ? '✓' : '—'}</td><td>${ds.some(d => CAT[d.cat].coupler) ? '✓' : '—'}</td></tr>`; }).join('')}</table></div>`;
    return devTable(p.devices.filter(d => CAT[d.cat].bus), 'Topology – all bus devices', 'Area.Line.Device');
  }
  // group addresses
  if (s && s.t === 'ga') {
    const g = P.ga(p, s.id); if (!g) return '';
    const as = P.associations(p, g);
    return `<div class="chead">${ic('ga', 'width=20 height=20')}<h2><span class="mono">${ADDR.ga(g)}</span> ${E(g.name)}</h2><span class="sub">${DPT.label(g.dpt)}</span></div><div class="cbody" data-sk="assoc">${as.length ? `<table class="grid"><tr><th>Number</th><th>Name</th><th>Object Function</th><th>Device</th><th>Address</th><th>C</th><th>R</th><th>W</th><th>T</th><th>U</th><th>Data Type</th><th>Sending</th><th></th></tr>${as.map(a => { const f = flagsOf(a.dev, a.obj.key); return `<tr><td>${a.obj.num}</td><td>${E(a.obj.name)}</td><td>${E(a.obj.func)}</td><td><a href="#" data-act="sel" data-arg="dev:${a.dev.id}">${E(a.dev.name)}</a></td><td class="mono">${a.dev.ia || '-.-.-'}</td>${'crwtu'.split('').map(k => `<td class="c">${f[k] ? '●' : ''}</td>`).join('')}<td>${DPT.label(a.obj.dpt)}</td><td class="c">${a.sending ? '<b>S</b>' : ''}</td><td><button class="btn sm dang" data-act="unlink" data-arg="${a.dev.id}|${a.obj.key}|${g.id}">Remove</button></td></tr>`; }).join('')}</table>` : `<div class="empty">No associations yet.<br><br>Open a device (Buildings or Topology view), go to <b>Group Objects</b> and drag an object onto this group address – or use the <b>Link</b> button.</div>`}</div>`;
  }
  let list = p.gas, title = 'All group addresses';
  if (s && s.t === 'main') { list = p.gas.filter(g => g.main == s.id); title = `Main group ${s.id}`; }
  if (s && s.t === 'middle') { const [m, mi] = s.id.split('/').map(Number); list = p.gas.filter(g => g.main === m && g.middle === mi); title = `Middle group ${s.id}`; }
  list = list.slice().sort((a, b) => ADDR.toFree(a) - ADDR.toFree(b));
  return `<div class="chead"><h2>${title}</h2><span class="sp"></span>${s && s.t === 'middle' ? '<button class="btn sm pri" data-act="addGA">＋ Add Group Address</button>' : s && s.t === 'main' ? '<button class="btn sm" data-act="addMiddle">＋ Add Middle Group</button>' : '<button class="btn sm" data-act="addMain">＋ Add Main Group</button>'}</div><div class="cbody" data-sk="galist">${list.length ? `<table class="grid"><tr><th>Address</th><th>Name</th><th>Description</th><th>Data Type</th><th>Length</th><th>Associations</th><th>2-level</th><th>Free</th></tr>${list.map(g => `<tr data-act="sel" data-arg="ga:${g.id}" data-drop="ga:${g.id}"><td class="mono">${ADDR.ga(g)}</td><td>${E(g.name)}</td><td>${E(g.desc)}</td><td>${DPT.label(g.dpt)}</td><td>${g.dpt ? DPT[g.dpt].len : ''}</td><td>${P.associations(p, g).length}</td><td class="mono">${ADDR.to2(g)}</td><td class="mono">${ADDR.toFree(g)}</td></tr>`).join('')}</table>` : '<div class="empty">No group addresses yet.<br>Use <b>Edit → Add Main Group</b>, then <b>Add Middle Group</b> and <b>Add Group Address</b>.</div>'}</div>`;
}
function deviceEditor(d) {
  const c = CAT[d.cat];
  const tabs = c.bus ? [['objects', 'Group Objects'], ['params', 'Parameters'], ['info', 'Information']] : [['info', 'Information']];
  if (!tabs.find(t => t[0] === A.devTab)) A.devTab = tabs[0][0];
  let body = '';
  if (A.devTab === 'objects') body = objectsTable(d);
  if (A.devTab === 'params') body = paramsHTML(d);
  if (A.devTab === 'info') body = `<div style="padding:16px;max-width:700px"><p><b>${c.name}</b> · ${c.order}</p><p>${c.info}</p><p>Terminals: ${c.terms.map(t => `<span class="chip">${t}</span>`).join('')}</p>${c.bus ? `<p>Application: ${c.app || 'system'} · ${allObjects(d).length} group objects (${deviceObjects(d).length} visible with the current parameters)</p>` : '<p>This is not a KNX bus device: it has no individual address and no application.</p>'}</div>`;
  return `<div class="chead">${ic(devIcon(d), 'width=22 height=22')}<h2>${d.ia ? `<span class="mono">${d.ia}</span> ` : ''}${E(d.name)}</h2><span class="sub">${c.name}</span><span class="sp"></span><button class="btn sm" data-act="closeDev">✕ Close</button></div><div class="tabs2">${tabs.map(t => `<div class="t ${A.devTab === t[0] ? 'on' : ''}" data-act="devTab" data-arg="${t[0]}">${t[1]}</div>`).join('')}</div><div class="cbody" style="display:flex;flex-direction:column" data-sk="dev-${A.devTab}">${body}</div>`;
}
function objectsTable(d) {
  const p = A.p, objs = deviceObjects(d);
  if (!objs.length) return '<div class="empty">This device has no group objects.</div>';
  const rows = objs.map(o => {
    const f = flagsOf(d, o.key, objs), gas = P.linkedGAs(p, d, o.key);
    const chips = gas.map((g, i) => `<span class="chip ${i === 0 ? 's' : ''}" title="${E(g.name)}${i === 0 ? ' (sending address)' : ' (listening)'}">${i === 0 ? 'S ' : `<span class="mk" data-act="mkSend" data-arg="${d.id}|${o.key}|${g.id}" title="Make sending address">⇧</span>`}${ADDR.ga(g)}<span class="x" data-act="unlink" data-arg="${d.id}|${o.key}|${g.id}">✕</span></span>`).join('');
    return `<tr draggable="true" data-drag="co:${d.id}:${o.key}" class="drag"><td>${o.num}</td><td>${E(o.name)}</td><td>${E(o.func)}</td><td style="white-space:normal;min-width:150px">${chips} <button class="btn sm" data-act="linkDlg" data-arg="${d.id}|${o.key}">${ic('link', 'width=12 height=12 style="vertical-align:-2px"')} Link</button></td><td>${DPT[o.dpt].len}</td>${'crwtu'.split('').map(k => `<td class="c"><input type="checkbox" class="flag" ${f[k] ? 'checked' : ''} data-chg="flag" data-arg="${d.id}|${o.key}|${k}"></td>`).join('')}<td>${DPT.label(o.dpt)}</td><td>Low</td></tr>`;
  }).join('');
  const gaList = p.gas.slice().sort((a, b) => ADDR.toFree(a) - ADDR.toFree(b)).map(g => `<div class="tn" data-drop="ga:${g.id}" data-act="sel" data-arg="ga:${g.id}" style="padding-left:6px">${ic('ga')}<span class="mono">${ADDR.ga(g)}</span>&nbsp;<span class="tl">${E(g.name)}</span><span class="tsub">${g.dpt || ''}</span></div>`).join('');
  return `<div style="flex:1;overflow:auto;min-height:120px" data-sk="objs"><table class="grid"><tr><th>Number</th><th>Name</th><th>Object Function</th><th>Group Addresses</th><th>Length</th><th title="Communication">C</th><th title="Read">R</th><th title="Write">W</th><th title="Transmit">T</th><th title="Update">U</th><th>Data Type</th><th>Priority</th></tr>${rows}</table></div>
  <div style="border-top:2px solid var(--line);height:190px;display:flex;flex-direction:column"><div style="padding:4px 10px;background:var(--panel2);font-size:12px;color:var(--tx2);border-bottom:1px solid var(--line2)"><b>Group addresses</b> – drag a group object onto a group address to link it (first link = sending address)</div><div style="overflow:auto;flex:1" data-sk="galmini">${gaList || '<div class="empty" style="padding:14px">No group addresses yet – use the <b>Link</b> button to create one directly.</div>'}</div></div>`;
}
function paramsHTML(d) {
  const pages = deviceParams(d);
  if (A.paramPage >= pages.length) A.paramPage = 0;
  const pg = pages[A.paramPage];
  return `<div class="params"><div class="pages">${pages.map((x, i) => `<div class="pg ${i === A.paramPage ? 'on' : ''}" data-act="paramPage" data-arg="${i}">${x.page}</div>`).join('')}</div><div class="pform"><h3 style="margin-top:0">${pg.page}</h3>${pg.params.map(q => `<div class="prow"><label>${q.label}</label><select data-chg="param" data-arg="${d.id}|${q.key}">${q.options.map(o => `<option value="${o.v}" ${paramVal(d, q.key) === o.v ? 'selected' : ''}>${o.l}</option>`).join('')}</select></div>`).join('')}<p style="color:var(--tx3);margin-top:16px">Changing parameters can show or hide group objects. Changes must be downloaded (Par column).</p></div></div>`;
}

/* ------------------------------ Right dock ------------------------------- */
function rightDock() {
  return `<div class="right">${A.level ? missionHTML() : ''}<div class="rtabs"><div class="t ${A.rightTab === 'props' ? 'on' : ''}" data-act="rightTab" data-arg="props">Properties</div><div class="t ${A.rightTab === 'catalog' ? 'on' : ''}" data-act="rightTab" data-arg="catalog">Catalog</div></div><div class="rbody" data-sk="right">${A.rightTab === 'props' ? propsHTML() : catalogHTML()}</div></div>`;
}
function missionHTML() {
  const L = A.lvData, lv = A.level, who = CAST[lv.chapter.who];
  const strike = !lv.inst && !lv.trouble && !lv.course ? ' strike' : '';   // Starter course: finished tasks are crossed out
  if (!A.missionOpen) return `<div class="mission${strike}"><div class="mh" data-act="toggleMission">${ic('story', 'width=16 height=16')}<b>Mission – ${A.objDone.filter(Boolean).length}/${L.O.length}</b>▼</div></div>`;
  const objs = L.O.map((o, i) => { const done = A.objDone[i], show = (A.level.guided || A.revealed.has(i)) && o.how && !done; return `<div class="obj ${done ? 'done' : ''}"><div class="ck">${done ? '✓' : ''}</div><div style="flex:1"><div class="ot">${o.t}</div>${show ? `<div class="how">${o.how}</div>` : ''}</div>${o.how && !done && !show ? `<span class="q" data-act="reveal" data-arg="${i}" title="Show how (counts as hint)">?</span>` : ''}</div>`; }).join('');
  const faults = L.faults && A.revealed.has('f') ? `<div class="how" style="margin:6px 0">${L.faults.map(f => '• ' + f).join('<br>')}</div>` : '';
  const mfoot = `<div class="mfoot"><button class="btn sm" data-act="hint">💡 Hint</button><button class="btn sm" data-act="lesson" data-arg="${lv.chapter.lesson}">📖 Lesson</button><button class="btn sm" data-act="restartLevel">↺ Restart</button><span style="flex:1"></span><button class="btn sm" data-act="goHome">Exit</button></div>`;
  if (lv.wo) return `<div class="mission wo${strike}"><div class="mh" data-act="toggleMission">${ic('story', 'width=16 height=16')}<b>${E(lv.title)}</b>▲</div><div class="mb" data-sk="mission"><div class="wosheet">${woHead(lv, L)}<div class="wosec">Description of the work</div><div class="wodesc">${L.brief}</div><div class="wosec">Tasks</div>${objs}${faults}<div class="wosec">Material on site</div>${woMaterialsHTML(A.p)}<div class="wosign"><span>Completed and tested</span><b>${A.objDone.every(Boolean) ? '✓ ' + E(SAVE.name || 'Technician') : '__________________'}</b></div></div></div>${mfoot}</div>`;
  return `<div class="mission${strike}"><div class="mh" data-act="toggleMission">${ic('story', 'width=16 height=16')}<b>${E(lv.title)}</b>▲</div><div class="mb" data-sk="mission"><div class="brief"><div class="av" style="background:${who.col}">${who.av}</div><div class="bt"><div class="who">${who.name}</div>${L.brief}</div></div>${objs}${faults}</div>${mfoot}</div>`;
}
function selName(s) { const p = A.p; if (!s) return ''; if (s.t === 'space') return (P.space(p, s.id) || {}).name; if (s.t === 'line') return 'Line ' + s.id; if (s.t === 'dev') { const d = P.dev(p, s.id); return d ? `${d.name} (same room / line)` : ''; } return ''; }
function propsHTML() {
  const p = A.p, s = A.psel;
  if (!s) return `<div class="empty" style="padding:20px">Select an element to see its properties.</div>`;
  if (s.t === 'dev') {
    const d = P.dev(p, s.id); if (!d) return '';
    const c = CAT[d.cat], st = P.status(p, d), w = analyzeWiring(p).dev[d.id];
    const spaces = P.roomsOf(p);
    let h = `<div class="pf"><label>Name</label><input type="text" value="${E(d.name)}" data-chg="devName" data-arg="${d.id}"></div>`;
    if (c.bus) h += `<div class="pf"><label>Individual Address</label><input type="text" class="mono" value="${E(d.ia || '')}" placeholder="e.g. 1.1.1" data-chg="devIA" data-arg="${d.id}"><div style="font-size:11px;color:var(--tx3);margin-top:2px">Line: ${d.line || '— (not assigned)'} · ${c.coupler ? 'couplers use device number 0' : 'device numbers 1–255'}</div></div>`;
    if (c.psu) h += `<div class="pf"><label>Line supplied by this power supply</label><select data-chg="psuLine" data-arg="${d.id}">${p.lines.map(l => `<option ${d.line === `${l.a}.${l.l}` ? 'selected' : ''}>${l.a}.${l.l}</option>`).join('')}</select></div>`;
    h += `<div class="pf"><label>Room / location</label><select data-chg="devSpace" data-arg="${d.id}"><option value="">— none —</option>${spaces.map(sp => `<option value="${sp.id}" ${d.space === sp.id ? 'selected' : ''}>${E(sp.name)}</option>`).join('')}</select></div>`;
    h += `<div class="pf"><label>Description</label><textarea data-chg="devDesc" data-arg="${d.id}">${E(d.desc)}</textarea></div>`;
    if (c.kind === 'load') { const a = d.feed && P.dev(p, d.feed.act); h += `<div class="sec">Load</div><p style="font-size:12px">${a ? `Intended: ${E(a.name)} output ${d.feed.ch}` : 'Connect it in the Cabinet view.'}</p>`; }
    if (c.bus) {
      h += `<div class="sec">Commissioning</div><div class="statrow">${['adr', 'prg', 'par', 'grp', 'cfg'].map(k => `<span class="${st[k] ? 'y' : 'n'}">${k[0].toUpperCase() + k.slice(1)} ${st[k] ? '✓' : '✗'}</span>`).join('')}</div>`;
      h += `<div style="font-size:11.5px;color:var(--tx2);margin:6px 0">On the device: IA <span class="mono">${d.loadedIA || '15.15.255 (factory)'}</span> · ${d.loadedApp ? 'application loaded' : 'no application'}<br>Bus voltage: ${busBadge(w)}</div>`;
      h += `<div class="progbox"><div class="pbtn" data-act="progBtn" data-arg="${d.id}" title="Programming button"></div><div class="led ${d.prog ? 'on' : ''}"></div><div style="font-size:12px">Programming button &amp; LED<br><span style="color:var(--tx3)">(physical button on the device)</span></div></div>`;
      h += `<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap"><button class="btn sm" data-act="dlIA">Download IA</button><button class="btn sm" data-act="dlApp">Download Application</button><button class="btn sm pri" data-act="dlFull">Full download</button></div>`;
    }
    h += `<div class="sec">Product</div><div style="font-size:12px">${c.name}<br><span class="mono">${c.order}</span><br>${c.group}</div><div style="margin-top:14px"><button class="btn sm dang" data-act="deleteSel">Delete device</button></div>`;
    return h;
  }
  if (s.t === 'space') {
    const sp = P.space(p, s.id); if (!sp) return '';
    return `<div class="pf"><label>Name</label><input type="text" value="${E(sp.name)}" data-chg="spName" data-arg="${sp.id}"></div><div class="pf"><label>Type</label><input type="text" disabled value="${{ building: 'Building', floor: 'Floor', room: 'Room', dist: 'Distribution board', corridor: 'Corridor' }[sp.type]}"></div><div style="display:flex;gap:6px;flex-wrap:wrap">${sp.type === 'building' ? '<button class="btn sm" data-act="addSpace" data-arg="floor">＋ Floor</button>' : ''}${sp.type !== 'room' && sp.type !== 'dist' ? '<button class="btn sm" data-act="addSpace" data-arg="room">＋ Room</button><button class="btn sm" data-act="addSpace" data-arg="dist">＋ Distribution board</button>' : ''}<button class="btn sm" data-act="rightTab" data-arg="catalog">＋ Devices</button>${sp.parent ? '<button class="btn sm dang" data-act="deleteSel">Delete</button>' : ''}</div>`;
  }
  if (s.t === 'line') { const l = p.lines.find(x => `${x.a}.${x.l}` === s.id); if (!l) return ''; const n = p.devices.filter(d => d.line === s.id && CAT[d.cat].bus).length; return `<div class="pf"><label>Name</label><input type="text" value="${E(l.name)}" data-chg="lineName" data-arg="${s.id}"></div><div class="pf"><label>Address</label><input type="text" disabled value="${s.id}"></div><p style="font-size:12px">${n} bus devices · ${p.devices.some(d => CAT[d.cat].psu && d.line === s.id) ? 'power supply present' : '<span style="color:var(--err)">no power supply assigned!</span>'}<br>Medium: TP (twisted pair)</p><button class="btn sm dang" data-act="deleteSel">Delete line</button>`; }
  if (s.t === 'area') { const a = p.areas.find(x => x.a == s.id); return `<div class="pf"><label>Name</label><input type="text" value="${E(a.name)}" data-chg="areaName" data-arg="${s.id}"></div><div class="pf"><label>Address</label><input type="text" disabled value="${s.id}"></div><button class="btn sm" data-act="addLine">＋ Add Line</button>`; }
  if (s.t === 'main') { const m = p.mains.find(x => x.num == s.id); return `<div class="pf"><label>Name</label><input type="text" value="${E(m.name)}" data-chg="mainName" data-arg="${s.id}"></div><div class="pf"><label>Address</label><input type="text" disabled value="${s.id}"></div><button class="btn sm" data-act="addMiddle">＋ Middle group</button> <button class="btn sm dang" data-act="deleteSel">Delete</button>`; }
  if (s.t === 'middle') { const [mm, mi] = s.id.split('/').map(Number); const m = p.middles.find(x => x.main === mm && x.num === mi); return `<div class="pf"><label>Name</label><input type="text" value="${E(m.name)}" data-chg="middleName" data-arg="${s.id}"></div><div class="pf"><label>Address</label><input type="text" disabled value="${s.id}"></div><button class="btn sm pri" data-act="addGA">＋ Group address</button> <button class="btn sm dang" data-act="deleteSel">Delete</button>`; }
  if (s.t === 'ga') {
    const g = P.ga(p, s.id); if (!g) return '';
    return `<div class="pf"><label>Name</label><input type="text" value="${E(g.name)}" data-chg="gaName" data-arg="${g.id}"></div><div class="pf"><label>Address (Main/Middle/Sub)</label><input type="text" class="mono" value="${ADDR.ga(g)}" data-chg="gaAddr" data-arg="${g.id}"></div><div class="pf"><label>Data Type</label><select data-chg="gaDpt" data-arg="${g.id}"><option value="">— not defined —</option>${Object.keys(DPT).filter(k => DPT[k].main).map(k => `<option value="${k}" ${g.dpt === k ? 'selected' : ''}>${DPT.label(k)}</option>`).join('')}</select></div><div class="pf"><label>Description</label><textarea data-chg="gaDesc" data-arg="${g.id}">${E(g.desc)}</textarea></div><p style="font-size:12px">2-level: <span class="mono">${ADDR.to2(g)}</span> · free: <span class="mono">${ADDR.toFree(g)}</span><br>${P.associations(p, g).length} associations</p><button class="btn sm dang" data-act="deleteSel">Delete group address</button>`;
  }
  return '<div class="empty" style="padding:20px">No properties.</div>';
}
const busBadge = w => !w ? '<span class="badge no">—</span>' : w.bus === 'ok' ? '<span class="badge ok">OK 29 V</span>' : w.bus === 'reverse' ? '<span class="badge warn">reverse polarity</span>' : w.bus === 'destroyed' ? '<span class="badge err">230 V – destroyed!</span>' : w.bus === 'partial' ? '<span class="badge warn">one core missing</span>' : w.bus === 'short' ? '<span class="badge err">short circuit</span>' : '<span class="badge no">no bus voltage</span>';
function catalogHTML() {
  const q = A.catSearch.toLowerCase(), groups = {};
  for (const [k, c] of Object.entries(CAT)) if (!c.hidden && (!q || (c.name + c.order + c.group + (c.maker || '')).toLowerCase().includes(q))) (groups[c.group] = groups[c.group] || []).push([k, c]);
  const icon = c => c.kind === 'sensor' ? 'sensor' : c.kind === 'actuator' ? 'actuator' : c.kind === 'load' ? 'load' : 'system';
  return `<input type="text" placeholder="Search catalog…" value="${E(A.catSearch)}" data-chg="catSearch" style="width:100%;margin-bottom:6px"><div style="font-size:11.5px;color:var(--tx3)">Manufacturer: Voltara (training catalog). Select a room or line first, then click ＋ or drag a product onto the tree.</div>${Object.entries(groups).map(([g, items]) => `<div class="cat-g">${g} <span style="font-weight:400;color:var(--tx3)">(${items.length})</span></div><div class="catgrid">${items.map(([k, c]) => `<div class="cat-i" draggable="true" data-drag="cat:${k}" title="${E(c.info)}"><span class="dgh" aria-label="Drag"></span><div class="ci">${ic(icon(c))}</div><div class="cn"><div>${c.name}</div><div class="co mono">${c.order}${c.custom ? ` · ★ ${E(c.maker)}` : ''}</div></div><button class="btn sm" data-act="addDev" data-arg="${k}">＋</button></div>`).join('')}</div>`).join('')}`;
}

/* ------------------------------ Bottom dock ------------------------------ */
function bottomDock() {
  const p = A.p;
  let body = '';
  if (A.bottomOpen) {
    if (A.bottomTab === 'monitor') {
      const gaOpts = p.gas.slice().sort((a, b) => ADDR.toFree(a) - ADDR.toFree(b)).map(g => `<option value="${ADDR.ga(g)}">${ADDR.ga(g)} ${E(g.name)}</option>`).join('');
      body = `<div class="montools"><button class="btn sm" data-act="monToggle">${A.monitorOn ? '■ Stop' : '▶ Start'}</button><button class="btn sm" data-act="clearMon">Clear</button><span style="margin-left:10px;color:var(--tx3)">Group value:</span><select id="mGA" style="max-width:240px">${gaOpts}</select><input type="text" id="mVal" placeholder="value, e.g. 1 / 50 / 21.5" style="width:150px"><button class="btn sm" data-act="monWrite">Write</button><button class="btn sm" data-act="monRead">Read</button><span style="color:var(--tx3);font-size:11px">(sent via ${p.connection ? E(p.connection) : 'no connection'})</span></div><table class="grid"><tr><th>#</th><th>Time</th><th>Service</th><th>Flags</th><th>Prio</th><th>Source Address</th><th>Source Name</th><th>Destination Address</th><th>Destination Name</th><th>Rout</th><th>Type</th><th>DPT</th><th>Info</th></tr>${A.monitor.slice(-300).reverse().map(t => `<tr class="${t.type === 'GroupValueRead' ? 'tg-read' : t.type === 'GroupValueResponse' ? 'tg-resp' : ''}"><td>${t.n}</td><td class="mono">${t.time}</td><td>from bus</td><td></td><td>Low</td><td class="mono">${t.src}</td><td>${E(t.srcName)}</td><td class="mono">${t.dst}</td><td>${E(t.dstName)}</td><td>6</td><td>${t.type}</td><td>${t.dpt ? t.dpt + ' ' + DPT[t.dpt].name : ''}</td><td class="mono">${t.info}</td></tr>`).join('')}</table>`;
    } else body = A.msgs.map(m => `<div class="msg ${m.kind}"><span class="tm">${m.t}</span><span>${m.text}</span></div>`).join('') || '<div class="empty" style="padding:12px">No messages.</div>';
  }
  return `<div class="bottom ${A.bottomOpen ? '' : 'closed'}"><div class="bh"><div class="t ${A.bottomTab === 'monitor' ? 'on' : ''}" data-act="bottomTab" data-arg="monitor">Group Monitor (${A.monitor.length})</div><div class="t ${A.bottomTab === 'msgs' ? 'on' : ''}" data-act="bottomTab" data-arg="msgs">Messages (${A.msgs.length})</div><span class="sp"></span><span class="t" data-act="toggleBottom">${A.bottomOpen ? '▼' : '▲'}</span></div><div class="bb" data-sk="bottom-${A.bottomTab}">${body}</div></div>`;
}

/* ------------------------------ Cabinet view ----------------------------- */
const CORE_LBL = { red: 'rd', black: 'bk', yellow: 'ye', white: 'wh', brown: 'bn', blue: 'bu', grey: 'gr', gy: 'gnye' };
/* wires at a terminal (for the "connected" look and the list under the toolbar) */
const termWires = key => ((A.p && A.p.wires) || []).filter(w => w.a === key || w.b === key);
const wireCss = w => (WIRE_COLORS[w.color] && (WIRE_COLORS[w.color].stroke || WIRE_COLORS[w.color].css)) || '#888';
function termState(key) {
  const ws = termWires(key);
  if (!ws.length) return { cls: '', attr: '', badge: '' };
  const sel = A.selWire && ws.some(w => w.id === A.selWire);
  return { cls: ` wired${sel ? ' wsel' : ''}`, attr: ` style="--wc:${wireCss(ws[0])}"`, badge: `<b class="tw" title="${ws.length} wire${ws.length > 1 ? 's' : ''} connected">${ws.length > 1 ? ws.length : '✓'}</b>` };
}
function termName(key) {
  const i = key.lastIndexOf(':'), id = key.slice(0, i), t = key.slice(i + 1);
  const d = id === 'supply' ? null : P.dev(A.p, id);
  const dev = id === 'supply' ? 'Mains feed' : d ? d.name : id[0] === 'k' ? 'cable end' : id;
  return `${dev} ${t === 'B-' ? 'B−' : t === 'gy' ? 'green-yellow' : t}`;
}
/* the wires at the selected terminal, each with a remove button */
function pendWiresHTML() {
  if (!A.pend) return '';
  const ws = termWires(A.pend);
  if (!ws.length) return `<div class="cabpend"><b>${E(termName(A.pend))}</b> selected – ${A.touch ? 'tap' : 'click'} a second terminal to connect a wire.</div>`;
  return `<div class="cabpend"><b>${E(termName(A.pend))}</b> – ${ws.length} wire${ws.length > 1 ? 's' : ''}:${ws.map(w => `<span class="pw"><i style="background:${wireCss(w)}"></i>to ${E(termName(w.a === A.pend ? w.b : w.a))}${w.internal ? '' : `<button class="btn sm dang" data-act="delWire" data-arg="${w.id}" title="Remove this wire">✕</button>`}</span>`).join('')}<span class="sub">or ${A.touch ? 'tap' : 'click'} a second terminal to add a wire</span></div>`;
}
function termHTML(devId, t) {
  if (devId[0] === 'k' && CORE_LBL[t]) { const key = `${devId}:${t}`, st = termState(key); return `<div class="term core c-${t}${st.cls} ${A.pend === key ? 'pend' : ''}" data-act="term" data-arg="${key}" data-term="${key}"${st.attr} title="${t === 'gy' ? 'green-yellow' : t} core"><i></i>${CORE_LBL[t]}${st.badge}</div>`; }
  const cls = t === 'B+' ? 'bp' : t === 'B-' ? 'bm' : t === 'L' ? 'L' : t === 'N' ? 'N' : t === 'PE' ? 'PE' : t === 'A+' ? 'ap' : t === 'A-' ? 'am' : t.startsWith('DA') ? 'da' : 'O';
  const key = `${devId}:${t}`, st = termState(key);
  return `<div class="term ${cls}${st.cls} ${A.pend === key ? 'pend' : ''}" data-act="term" data-arg="${key}" data-term="${key}"${st.attr} title="${t}"><i></i>${t === 'B-' ? 'B−' : t}${st.badge}</div>`;
}
function moduleHTML(d, w) {
  const c = CAT[d.cat];
  let top, bot;
  if (c.psu) { top = ['L', 'N']; bot = ['B+', 'B-']; }
  else if (c.kind === 'load') { top = c.terms; bot = []; }
  else { top = c.terms.filter(t => ['B+', 'B-', 'A+', 'A-', 'L', 'N'].includes(t)); bot = c.terms.filter(t => !top.includes(t)); }
  if (c.psu && c.auxOut) bot = ['B+', 'B-', 'A+', 'A-'];
  const wd = w.dev[d.id];
  const st = c.kind === 'load' ? (() => { const m = w.loadMap[d.id]; return m && m.feeds.length ? `<span class="badge ok">on ${E(P.dev(A.p, m.feeds[0].act).name).slice(0, 18)} ${m.feeds.map(f => f.kind + f.ch).join('/')}</span>${m.nOk || c.load === 'blind' && m.nOk ? '' : '<span class="badge warn">N missing</span>'}` : '<span class="badge no">not connected</span>'; })()
    : c.psu ? (wd && wd.mains ? '<span class="badge ok">230 V in · 29 V out</span>' : '<span class="badge no">no mains</span>')
      : `${busBadge(wd)}${c.kind === 'actuator' ? (wd && wd.mains ? ' <span class="badge ok">230 V</span>' : ' <span class="badge no">no 230 V</span>') : ''}`;
  /* wide enough for its terminals: at most 8 per row (6 on touch screens, bigger terminals) – more go to a second row */
  const nT = Math.max(top.length, bot.length), slot = A.touch ? 38 : 30, maxPer = A.touch ? 6 : 8;
  let perRow = Math.ceil(nT / Math.ceil(nT / maxPer)); if (nT > maxPer && nT % 2 === 0 && perRow % 2) perRow++;   // keep U/D pairs together
  const width = Math.max(c.din ? Math.max(92, (c.w || 2) * 26 + 20) : c.kind === 'load' ? 118 : 120, perRow * slot + 18);
  return `<div class="mod ${c.din ? '' : c.kind === 'load' ? 'load' : 'field'} ${isSel('dev', d.id) ? 'selected' : ''}" style="width:${width}px"><div class="trow">${top.map(t => termHTML(d.id, t)).join('')}</div><div class="mlabel" data-act="sel" data-arg="dev:${d.id}" style="cursor:pointer">${E(d.name)}</div><div class="mia">${c.bus ? (d.loadedIA || '15.15.255') : c.psu ? 'PSU 640 mA' : ''}</div>${c.bus ? `<div class="mctl"><div class="pbtn" style="width:16px;height:16px;border-width:2px" data-act="progBtn" data-arg="${d.id}" title="Programming button"></div><div class="led ${d.prog ? 'on' : ''}"></div></div>` : ''}<div class="mctl" style="flex-wrap:wrap">${st}</div><div class="trow bot">${bot.map(t => termHTML(d.id, t)).join('')}</div></div>`;
}
function cabinetHTML() {
  const p = A.p, w = analyzeWiring(p);
  const distIds = new Set(p.spaces.filter(s => s.type === 'dist').map(s => s.id));
  const inDist = p.devices.filter(d => distIds.has(d.space) || (!d.space && CAT[d.cat].din));
  const distSp = p.spaces.find(s => s.type === 'dist');
  const boards = [`<div class="board" ${distSp ? `data-drop="space:${distSp.id}"` : ''}><h3>${ic('dist', 'width=18 height=18')} Distribution board</h3><div class="rail din"><div class="mod supply" style="width:124px"><div class="mlabel">Mains feed 230 V<br><span style="font-weight:400;font-size:10.5px">circuit breaker B16</span></div><div class="trow bot">${termHTML('supply', 'L')}${termHTML('supply', 'N')}${termHTML('supply', 'PE')}</div></div>${inDist.map(d => moduleHTML(d, w)).join('')}</div></div>`];
  for (const sp of p.spaces.filter(s => s.type === 'room' || s.type === 'corridor')) {
    const ds = p.devices.filter(d => d.space === sp.id && !inDist.includes(d));
    if (ds.length) boards.push(`<div class="board" style="background:#fbfbf8" data-drop="space:${sp.id}"><h3>${ic('room', 'width=18 height=18')} ${E(sp.name)}</h3><div class="rail">${ds.map(d => moduleHTML(d, w)).join('')}</div></div>`);
  }
  const rest = p.devices.filter(d => !inDist.includes(d) && !(d.space && P.space(p, d.space) && ['room', 'corridor'].includes(P.space(p, d.space).type)));
  if (rest.length) boards.push(`<div class="board"><h3>Unplaced devices</h3><div class="rail">${rest.map(d => moduleHTML(d, w)).join('')}</div></div>`);
  const msgs = [...w.errors.map(e => `<div>⛔ ${e}</div>`), ...[...new Set(w.warnings)].map(e => `<div>⚠ ${e}</div>`)].join('');
  return `<div style="display:flex;flex-direction:column;height:100%;min-height:0"><div class="cabbar"><b>Wire:</b><div class="swatches">${Object.entries(WIRE_COLORS).map(([k, c]) => `<div class="swatch ${A.wireColor === k ? 'on' : ''}" style="background:${c.css}" title="${c.label}" data-act="wireColor" data-arg="${k}"></div>`).join('')}</div><span style="font-size:12px">${WIRE_COLORS[A.wireColor].label}</span><span style="flex:1"></span><span style="font-size:12px;color:var(--tx3)">${wireHint()}</span><button class="btn sm" data-act="wireCheck">Check wiring</button><button class="btn sm dang" data-act="clearWires">Remove all wires</button></div>${pendWiresHTML()}${msgs ? `<div class="cabmsgs ${w.errors.length ? 'err' : ''}">${msgs}</div>` : ''}<div class="cabwrap" data-sk="cab" id="cabwrap" style="flex:1 1 0;min-height:0;height:auto"><div class="cab" id="cab">${boards.join('')}<svg class="wires" id="wires"></svg></div></div></div>`;
}
const wireHint = () => A.touch
  ? 'Tap a terminal, then a second one to connect. Tap a wire (or a terminal) to remove a wire.'
  : 'Click a terminal, then a second one to connect. Click a wire to select it, then ✕ Remove, Delete key or double-click. Esc cancels.';
/* mark the two terminals of the selected wire (without a full render) */
function refreshTerms() {
  document.querySelectorAll('.term.wsel').forEach(e => e.classList.remove('wsel'));
  const w = A.selWire && A.p.wires.find(x => x.id === A.selWire);
  if (w) [w.a, w.b].forEach(k => { const e = document.querySelector(`[data-term="${CSS.escape(k)}"]`); if (e) e.classList.add('wsel'); });
}
function drawWires() {
  const cab = document.getElementById('cab'), svg = document.getElementById('wires');
  if (!cab || !svg) return;
  const base = cab.getBoundingClientRect();
  svg.setAttribute('width', cab.scrollWidth); svg.setAttribute('height', cab.scrollHeight);
  const pos = k => { const e = cab.querySelector(`[data-term="${CSS.escape(k)}"] i`); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left - base.left + r.width / 2, r.top - base.top + r.height / 2]; };
  let h = '', hits = '', top = '', pop = '';
  if (A.selWire && !A.p.wires.some(w => w.id === A.selWire)) A.selWire = null;
  for (const wi of A.p.wires) {
    const a = pos(wi.a), b = pos(wi.b); if (!a || !b) continue;
    const dy = 34 + Math.min(120, Math.abs(b[0] - a[0]) * 0.12 + Math.abs(b[1] - a[1]) * 0.1);
    const d = `M${a[0]},${a[1]} C${a[0]},${a[1] + dy} ${b[0]},${b[1] + dy} ${b[0]},${b[1]}`, col = wireCss(wi), lbl = WIRE_COLORS[wi.color].label;
    const sel = wi.id === A.selWire;
    const vis = `<path d="${d}" stroke="${col}" class="w ${wi.bad ? 'bad' : ''} ${sel ? 'sel' : ''}"></path>`;
    if (sel) top = `<path d="${d}" class="glow"></path>` + vis; else h += vis;
    if (!wi.internal) hits += `<path d="${d}" class="hit" data-act="wireSel" data-arg="${wi.id}"><title>${lbl}${wi.bad ? ' – wrong colour!' : ''}: ${termName(wi.a)} → ${termName(wi.b)}</title></path>`;
    if (sel) {   // point in the middle of the curve: label + remove button there
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + dy * 0.75;
      pop = `<div class="wirepop" style="left:${Math.round(mx)}px;top:${Math.round(my)}px"><span class="sw" style="background:${col}"></span><span class="wl">${E(termName(wi.a))} → ${E(termName(wi.b))}${wi.bad ? ' <b style="color:#c62828">wrong colour</b>' : ''}</span><button class="btn sm dang" data-act="delWire" data-arg="${wi.id}">✕ Remove</button><button class="btn sm" data-act="wireSel" data-arg="" title="Close">Close</button></div>`;
    }
  }
  svg.innerHTML = h + top + hits;
  const old = cab.querySelector('.wirepop'); if (old) old.remove();
  if (pop) {
    cab.insertAdjacentHTML('beforeend', pop);
    /* keep the popup inside the visible part of the cabinet: above the wire if there is no room below */
    const el = cab.querySelector('.wirepop'), view = (cab.closest('.cabwrap') || cab).getBoundingClientRect();
    let r = el.getBoundingClientRect();
    if (r.bottom > view.bottom - 4) { el.style.transform = 'translate(-50%, calc(-100% - 16px))'; r = el.getBoundingClientRect(); }
    if (r.top < view.top + 4) { el.style.transform = 'translate(-50%,-50%)'; r = el.getBoundingClientRect(); }   // very short view: on the wire
    const dx = r.left < view.left + 4 ? view.left + 4 - r.left : r.right > view.right - 4 ? view.right - 4 - r.right : 0;
    if (dx) el.style.left = (parseFloat(el.style.left) + dx) + 'px';
  }
}

/* ------------------------------ Simulator -------------------------------- */
function simDevHTML(d, s) {
  const p = A.p;
    const c = CAT[d.cat], cfg = s.cfg(d), alive = s.alive(d), st = s.state(d);
    const head = `<div class="sn">${ic(devIcon(d), 'width=15 height=15')}<span>${E(d.name)}</span><span class="sp"></span>${c.bus ? `<span class="mono" style="font-size:10.5px;color:var(--tx3)">${d.loadedIA || ''}</span><div class="pbtn" style="width:14px;height:14px;border-width:2px" data-act="progBtn" data-arg="${d.id}" title="Programming button"></div><div class="led ${d.prog ? 'on' : ''}"></div>` : ''}</div>`;
    const note = c.bus && !alive ? '<div class="note">⚡ No bus voltage</div>' : c.bus && !cfg ? '<div class="note">Not programmed – no application loaded</div>' : '';
    if (c.app === 'button') {
      const r = [];
      for (let i = 0; i < c.ch; i++) {
        const X = CH[i], f = cfg ? cfg.params[`${X}.func`] : 'switch';
        let b = `<button data-act="simPress" data-arg="${d.id}|${X}|press">Press</button>`;
        if (f === 'dim') b = `<button data-act="simPress" data-arg="${d.id}|${X}|short">Short ●</button><button data-act="simPress" data-arg="${d.id}|${X}|up">Long ☀+</button><button data-act="simPress" data-arg="${d.id}|${X}|down">Long ☀−</button>`;
        if (f === 'blind') b = `<button data-act="simPress" data-arg="${d.id}|${X}|up">▲ Up</button><button data-act="simPress" data-arg="${d.id}|${X}|stop">■ Stop</button><button data-act="simPress" data-arg="${d.id}|${X}|down">▼ Down</button>`;
        if (f === 'off') b = '<button disabled>disabled</button>';
        r.push(`<div class="rocker"><div class="rl">${X}${st.co[`${X}.sw`] ? ' ●' : ''}</div>${b}</div>`);
      }
      return `<div class="sdev">${head}<div class="rockers">${r.join('')}</div>${note}</div>`;
    }
    if (c.app === 'presence') return `<div class="sdev">${head}<div class="tbar"><button class="btn sm" data-act="simPresence" data-arg="${d.id}|1">🚶 Person enters</button><button class="btn sm" data-act="simPresence" data-arg="${d.id}|0">Room empty</button><span>${st.co.out ? 'presence' : 'no presence'}</span></div>${note}</div>`;
    if (c.app === 'weather') { const m = st.meas || {}; return `<div class="sdev">${head}<div class="tbar">Wind <input type="range" min="0" max="30" step="1" value="${m.wind ?? 2}" data-chg="simMeas" data-arg="${d.id}|wind"> <b>${m.wind ?? 2} m/s</b></div><div class="tbar">Brightness <input type="range" min="0" max="60000" step="1000" value="${m.bright ?? 12000}" data-chg="simMeas" data-arg="${d.id}|bright"> <b>${m.bright ?? 12000} lx</b></div><div class="tbar"><button class="btn sm" data-act="simRain" data-arg="${d.id}">${m.rain ? '🌧 Rain – stop' : '☀ Start rain'}</button><span style="margin-left:auto">wind alarm: <b>${st.co.walarm ? 'ACTIVE' : 'off'}</b></span></div>${note}${c.aux && cfg && s.wiring.dev[d.id] && s.wiring.dev[d.id].aux !== 'ok' ? '<div class="note">No auxiliary voltage</div>' : ''}</div>`; }
    if (c.app === 'aq') { const m = st.meas || {}; return `<div class="sdev">${head}<div class="tbar">CO₂ <input type="range" min="400" max="2500" step="50" value="${m.co2 ?? 600}" data-chg="simMeas" data-arg="${d.id}|co2"> <b>${m.co2 ?? 600} ppm</b></div><div class="tbar">ventilation request: <b>${st.co.vent ? 'ON' : 'off'}</b></div>${note}</div>`; }
    if (c.app === 'rtc') { const t = st.temp ?? 19.5, sp = st.sp ?? (cfg ? +cfg.params.base : 21); return `<div class="sdev">${head}<div class="tbar">Actual <input type="range" min="14" max="28" step="0.5" value="${t}" data-chg="simTemp" data-arg="${d.id}"> <b>${t.toFixed(1)} °C</b></div><div class="tbar">Setpoint <button class="btn sm" data-act="simSp" data-arg="${d.id}|-0.5">−</button><b>${(+sp).toFixed(1)} °C</b><button class="btn sm" data-act="simSp" data-arg="${d.id}|0.5">+</button><span style="margin-left:auto">control value ${st.co.ctrl ?? 0} %</span></div>${note}</div>`; }
    if (c.kind === 'load') {
      const ls = s.loadState(d);
      if (c.load === 'blind') return `<div class="sdev"><div class="loadrow"><div class="window"><div class="bl" data-blind="${d.id}" style="height:${ls.v}%"></div></div><div><b>${E(d.name)}</b><br><span data-blindt="${d.id}">position ${Math.round(ls.v)} %</span>${ls.swapped ? '<br><span class="note">moves in the wrong direction (U/D swapped)</span>' : ''}</div></div></div>`;
      if (c.load === 'valve') return `<div class="sdev"><div class="loadrow"><div class="valve"><i style="width:${ls.v}%"></i></div><div><b>${E(d.name)}</b><br>valve ${Math.round(ls.v)} % ${ls.v > 0 ? '🔥' : ''}</div></div></div>`;
      const on = ls.v > 0;
      return `<div class="sdev"><div class="loadrow"><div class="bulb ${on ? 'on' : ''}" style="${on && ls.v < 100 ? `opacity:${0.45 + ls.v / 180}` : ''}">${ic('load')}</div><div><b>${E(d.name)}</b><br>${on ? (ls.dim || ls.v < 100 ? `on · ${Math.round(ls.v)} %` : 'ON') : 'off'}${ls.nomains ? ' <span class="note">(actuator has no 230 V)</span>' : ''}</div></div></div>`;
    }
    return '';
  }
function simHTML() {
  const p = A.p, s = new BusSim(p, 'real', p.rt);
  const rooms = p.spaces.filter(x => x.type === 'room' || x.type === 'corridor');
  const dev = d => simDevHTML(d, s);
  const roomCards = rooms.map(r => { const ds = p.devices.filter(d => d.space === r.id); return `<div class="room" data-drop="space:${r.id}"><div class="rh">${ic('room', 'width=16 height=16')}${E(r.name)}</div><div class="rc">${ds.map(dev).join('') || '<span style="color:var(--tx3)">empty room</span>'}</div></div>`; });
  const acts = p.devices.filter(d => CAT[d.cat].din);
  const dist = `<div class="room"><div class="rh">${ic('dist', 'width=16 height=16')}Distribution board</div><div class="rc">${acts.map(d => { const c = CAT[d.cat], st = s.state(d), alive = c.bus ? s.alive(d) : true, cfg = s.cfg(d); let outs = ''; if (c.kind === 'actuator') { const a = []; for (let n = 1; n <= c.ch; n++) { const v = c.app === 'dimmer' ? st.bri[n] : c.app === 'blind' ? st.pos[n] : st.out[n]; a.push(`<span class="${v ? 'on' : ''}">${c.dali ? 'G' : ''}${n}: ${c.app === 'switch' ? (v ? 'ON' : 'off') : Math.round(v || 0) + '%'}</span>`); } outs = `<div class="outs">${a.join('')}</div>`; }
 if (c.app === 'binary') { const a = []; for (let n = 1; n <= c.ch; n++) { const cl = (st.contacts || {})[n]; a.push(`<button class="btn sm" data-act="simContact" data-arg="${d.id}|${n}">${n}: ${cl ? 'closed ⏺' : 'open ○'}</button>`); } outs = `<div class="rockers">${a.join('')}</div>`; }
 if (c.app === 'meter') outs = `<div class="outs"><span>${Math.round(st.co.power || 0)} W</span><span>${Math.round(st.co.energy || 0)} Wh</span></div>`;
 if (c.app === 'logic') outs = `<div class="outs"><span class="${st.co.in1 ? 'on' : ''}">in1 ${st.co.in1 ? 1 : 0}</span><span class="${st.co.in2 ? 'on' : ''}">in2 ${st.co.in2 ? 1 : 0}</span><span class="${st.co.out ? 'on' : ''}">out ${st.co.out ? 1 : 0}</span></div>`; return `<div class="sdev"><div class="sn">${ic(devIcon(d), 'width=15 height=15')}<span>${E(d.name)}</span><span class="sp"></span>${c.bus ? `<span class="mono" style="font-size:10.5px;color:var(--tx3)">${d.loadedIA || ''}</span><div class="pbtn" style="width:14px;height:14px;border-width:2px" data-act="progBtn" data-arg="${d.id}"></div><div class="led ${d.prog ? 'on' : ''}"></div>` : ''}</div>${outs}${c.bus && !alive ? '<div class="note">⚡ No bus voltage</div>' : c.bus && !cfg ? '<div class="note">Not programmed</div>' : ''}</div>`; }).join('')}</div></div>`;
  return `<div class="simwrap" data-sk="sim"><div style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><b>Building Simulator</b><span style="color:var(--tx3);font-size:12px">This is the real building: devices behave exactly as they were <b>wired</b> and <b>downloaded</b> – not as the project says. Watch the Group Monitor below.</span><span style="flex:1"></span><button class="btn sm" data-act="simReset">Reset states</button></div><div class="simgrid">${roomCards.join('')}${dist}</div></div>`;
}

/* ------------------------------ Mutations -------------------------------- */
function commit(noRender) {
  if (A.sandboxId) saveSandbox();
  evaluate();
  if (!noRender) render();
}
function evaluate() {
  if (!A.level || !A.lvData || !A.lvData.O) return;
  const x = { w: analyzeWiring(A.p), seen: A.seen };
  A.objDone = A.lvData.O.map(o => { try { return !!o.c(A.p, x); } catch (e) { console.warn(e); return false; } });
  if (!A.done && A.objDone.every(Boolean)) { A.done = true; setTimeout(levelComplete, 450); }
}
function linkCO(d, key, g, silent) {
  const o = deviceObjects(d).find(x => x.key === key);
  if (!o) return false;
  if (!g.dpt) { g.dpt = o.dpt; msg(`Group address ${ADDR.ga(g)} got data type ${o.dpt} from the first linked object.`); }
  if (DPT[g.dpt].len !== DPT[o.dpt].len) { err(`Cannot link: object "${o.name} – ${o.func}" is ${DPT[o.dpt].len} but group address ${ADDR.ga(g)} is ${DPT[g.dpt].len} (${g.dpt}). The sizes must match.`); return false; }
  if (g.dpt !== o.dpt && !silent) toast(`Note: data types differ (${o.dpt} vs ${g.dpt}) but have the same length.`, 'warn');
  const l = d.links[key] = d.links[key] || [];
  if (l.includes(g.id)) { toast('Already linked.', 'warn'); return false; }
  l.push(g.id);
  msg(`Linked ${E(d.name)} object ${o.num} "${o.func}" with ${ADDR.ga(g)}${l.length === 1 ? ' (sending address)' : ''}.`, 'ok');
  return true;
}
function nextFree(list, from, max) { for (let i = from; i <= max; i++) if (!list.includes(i)) return i; return null; }
function addDeviceFromCatalog(cat, target) {
  const p = A.p, c = CAT[cat];
  let space = null, line = null;
  const S0 = A.view === 'catalog' || !A.sel ? A.psel : A.sel;
  const t = (target && !target.startsWith('any:')) ? target : (S0 ? S0.t + ':' + S0.id : '');
  const [tt, tid] = t.split(/:(.*)/s);
  if (tt === 'space') {
    const sp = P.space(p, tid);
    if (sp && sp.type !== 'building' && sp.type !== 'floor') space = sp.id;
    else if (sp) {
      const under = [], rec = id => P.children(p, id).forEach(ch => { under.push(ch); rec(ch.id); });
      rec(sp.id);
      const pick = (c.din && under.find(x => x.type === 'dist')) || under.find(x => x.type === 'room' || x.type === 'corridor') || under.find(x => x.type === 'dist');
      if (!pick) return toast(`"${E(sp.name)}" has no rooms yet – add a room first, then drop the device into it.`, 'warn');
      space = pick.id;
      toast(`Added to "${E(pick.name)}" (devices are placed in rooms or distribution boards).`, 'info');
    }
  }
  if (tt === 'dev') { const d = P.dev(p, tid); if (d) { space = d.space; line = d.line; } }
  if (tt === 'line') line = tid;
  if (!space) { const want = c.din ? 'dist' : 'room'; const sp = p.spaces.find(s => s.type === want) || p.spaces.find(s => s.type === 'room' || s.type === 'dist'); space = sp ? sp.id : null; }
  if (!line) line = (p.lines.find(l => l.l > 0) ? `${p.lines.find(l => l.l > 0).a}.${p.lines.find(l => l.l > 0).l}` : null);
  const d = P.addDevice(p, cat, { space, line: line || '1.1' });
  if (!p.autoIA && c.bus) { d.ia = null; d.line = null; }
  if (c.psu) d.line = line || '1.1';
  msg(`Added ${c.name}${d.ia ? ' with address ' + d.ia : ''}.`, 'ok');
  if (A.view === 'catalog') A.psel = { t: 'dev', id: d.id }; else A.sel = { t: 'dev', id: d.id };
  if (A.lay.dock === 'tabs') A.rightTab = 'props';
  commit();
}

/* ---------------------------- Commissioning ------------------------------ */
function selDev() { const s = A.psel || A.sel; return s && s.t === 'dev' ? P.dev(A.p, s.id) : null; }
function runOp(text, ms, fn) {
  if (A.busy) return toast('Another operation is still running.', 'warn');
  A.busy = { text, pct: 0 }; render();
  const t0 = Date.now();
  const iv = setInterval(() => { A.busy.pct = Math.min(100, (Date.now() - t0) / ms * 100); const e = document.getElementById('pbar'); if (e) e.style.width = A.busy.pct + '%'; }, 60);
  setTimeout(() => { clearInterval(iv); A.busy = null; fn(); commit(); }, ms);
}
function checkCommon(d) {
  if (!A.p.connection) { err('No bus connection selected. Choose a USB or IP interface first (Bus connection in the top right corner).'); return false; }
  if (!CAT[d.cat].bus) { err(`"${d.name}" is not a bus device and cannot be programmed.`); return false; }
  return true;
}
function busOk(d) { const w = analyzeWiring(A.p); return w.dev[d.id] && w.dev[d.id].bus === 'ok' && !w.errors.length; }
function dlIA(d, then) {
  if (!checkCommon(d)) return;
  if (!d.ia) return err(`"${d.name}" has no individual address in the project. Enter one in the Properties panel first.`);
  const ia = ADDR.parseIA(d.ia);
  if (!A.p.lines.some(l => `${l.a}.${l.l}` === ia.line)) return err(`Line ${ia.line} does not exist in the topology.`);
  const w = analyzeWiring(A.p);
  const other = A.p.devices.find(x => x !== d && x.loadedIA === d.ia && w.dev[x.id] && w.dev[x.id].bus === 'ok');
  if (other) return err(`Address ${d.ia} is already used on the bus by "${other.name}". Individual addresses must be unique.`);
  const progs = A.p.devices.filter(x => x.prog && w.dev[x.id] && w.dev[x.id].bus === 'ok');
  if (progs.length > 1) return err(`${progs.length} devices are in programming mode (${progs.map(x => x.name).join(', ')}). Only ONE device may be in programming mode – press the button again on the wrong ones.`);
  if (!progs.length) { A.waitProg = d.id; A.waitThen = then || null; msg(`Download individual address ${d.ia}: waiting for programming button on "${d.name}"…`); render(); return; }
  if (progs[0] !== d) return err(`The device in programming mode is "${progs[0].name}", not "${d.name}". It would receive the wrong address! Switch its programming mode off and press the button on the correct device.`);
  runOp(`Downloading individual address ${d.ia}…`, 900, () => {
    d.loadedIA = d.ia; d.prog = false; A.waitProg = null;
    msg(`Individual address ${d.ia} written to "${d.name}". Programming LED off.`, 'ok');
    toast(`✓ Individual address ${d.ia} downloaded`, 'ok');
    if (then) setTimeout(() => then(d), 50);
  });
}
function dlApp(d) {
  if (!checkCommon(d)) return;
  if (!d.ia) return err(`"${d.name}" has no individual address.`);
  if (!d.loadedIA) return err(`"${d.name}" still has the factory address 15.15.255. Download the individual address first.`);
  if (d.loadedIA !== d.ia) return err(`Device not found at ${d.ia} – it currently has address ${d.loadedIA}. Download the individual address again.`);
  if (!busOk(d)) return err(`Device ${d.ia} does not respond. Check the bus connection of "${d.name}" (Cabinet).`);
  const parts = CAT[d.cat].coupler ? 'application, parameters and filter table' : 'application, parameters, group addresses, associations and flags';
  runOp(`Downloading ${d.ia} – ${parts}…`, 1300, () => {
    d.loadedApp = P.snapshot(A.p, d);
    msg(`"${d.name}" (${d.ia}): ${parts} downloaded.`, 'ok');
    toast(`✓ ${d.ia} ${E(d.name)} programmed`, 'ok');
  });
}
function dlAll() {
  if (!A.p.connection) return err('No bus connection selected.');
  const list = A.p.devices.filter(d => CAT[d.cat].bus);
  const todo = list.filter(d => { const s = P.status(A.p, d); return s.adr && !(s.prg && s.par && s.grp && s.cfg); });
  const noIA = list.filter(d => !P.status(A.p, d).adr);
  const dead = todo.filter(d => !busOk(d));
  const ok = todo.filter(d => busOk(d));
  if (!ok.length) { if (noIA.length) err(`${noIA.length} device(s) need their individual address first (${noIA.map(d => d.name).join(', ')}). Use "Individual Address" download with the programming button.`); else if (dead.length) err(`No response from ${dead.map(d => d.name).join(', ')} – check the bus.`); else toast('Everything is up to date.', 'ok'); return; }
  runOp(`Downloading ${ok.length} device(s)…`, 700 + ok.length * 450, () => {
    for (const d of ok) { d.loadedApp = P.snapshot(A.p, d); msg(`"${d.name}" (${d.ia}) application downloaded.`, 'ok'); }
    if (dead.length) msg(`No response: ${dead.map(d => d.name).join(', ')}`, 'err');
    if (noIA.length) msg(`Skipped (no individual address on device): ${noIA.map(d => d.name).join(', ')}`, 'warn');
    toast(`✓ ${ok.length} device(s) downloaded${noIA.length ? ` · ${noIA.length} need an IA download first` : ''}`, noIA.length || dead.length ? 'warn' : 'ok');
  });
}
function toggleProg(id) {
  const d = P.dev(A.p, id); if (!d || !CAT[d.cat].bus) return;
  if (!busOk(d)) { d.prog = false; err(`"${d.name}" has no bus voltage – the programming LED does not light up.`); return render(); }
  d.prog = !d.prog;
  msg(`Programming button pressed on "${d.name}" – LED ${d.prog ? 'ON' : 'off'}.`);
  if (A.waitProg && d.prog) {
    const target = P.dev(A.p, A.waitProg), then = A.waitThen; A.waitProg = null; A.waitThen = null;
    render(); return dlIA(target, then);
  }
  commit();
}

/* ------------------------------ Simulation ------------------------------- */
function simRun(fn) {
  const s = new BusSim(A.p, 'real', A.p.rt);
  fn(s); s.run();
  const now = new Date();
  for (const t of s.log) {
    if (!A.monitorOn) break;
    const src = A.p.devices.find(d => d.loadedIA === t.srcIA), g = P.gaByAddr(A.p, t.ga);
    A.monitor.push({ n: ++A.tgCount, time: now.toLocaleTimeString() + '.' + String(now.getMilliseconds()).padStart(3, '0'), src: t.srcIA || '?', srcName: src ? src.name : (t.src ? t.src.name : 'Interface'), dst: t.ga, dstName: g ? g.name : '', type: t.type, dpt: t.dpt, info: t.value == null ? '' : `${DPT.encode(t.dpt, t.value)} | ${t.dpt ? DPT[t.dpt].fmt(t.value) : t.value}` });
  }
  if (A.monitor.length > 1000) A.monitor.splice(0, A.monitor.length - 1000);
  trackSeen(s);
  return s;
}
function trackSeen(s) {
  for (const d of A.p.devices) if (CAT[d.cat].kind === 'load') { const ls = s.loadState(d); if (ls.v > 0 || (ls.tgt || 0) > 0) A.seen.add('on:' + d.id); }
}
function explainSilence(s, d, what) {
  if (s.log.length) return;
  const c = s.cfg(d);
  const why = !s.alive(d) ? 'the device has no bus voltage' : !c ? 'the device is not programmed (no application loaded)' : `the object has no sending group address, or its C/T flags are not set (or the channel function does not fit)`;
  msg(`"${d.name}" ${what}: no telegram – ${why}.`, 'warn');
}

/* ------------------------------ Level flow ------------------------------- */
function startLevel(n) {
  const lv = getLevel(n);
  const data = lv.make();
  A.level = lv; A.mistakes = 0; A.hints = 0; A.done = false; A.revealed = new Set(); A.seen = new Set(); A.monitor = []; A.msgs = []; A.tgCount = 0;
  A.sandboxId = null; A.modal = null; A.waitProg = null;
  if (data.quiz) { persist(); A.quiz = { lv, qs: data.quiz, i: 0, state: {}, first: [], wrong: 0, solved: false, feedback: '' }; A.screen = 'quiz'; A.lvData = data; render(); return showIntro(lv, data); }
  A.p = data.p; A.lvData = data; A.screen = 'work'; LAY.resetProject();
  A.view = { groups: 'groups', topology: 'topology', buildings: 'buildings', cabinet: 'cabinet', sim: 'sim' }[data.view] || 'buildings';
  A.sel = null; A.rightTab = 'props'; A.missionOpen = true; A.ribbon = data.view === 'topology' || data.view === 'sim' ? 'comm' : 'edit';
  if (lv.base === 'program' || lv.base === 'multi') A.ribbon = 'comm';
  if (lv.base === 'wire') A.ribbon = 'home';
  if (lv.base === 'bld') { A.ribbon = 'edit'; A.view = 'buildings'; }
  evaluate(); render(); showIntro(lv, data);
}
function showIntro(lv, data) {
  if (lv.wo) return modal(lv.title.replace(/  .*/, ''), `<div class="wosheet">${woHead(lv, data)}<div class="wosec">Description of the work</div><div class="wodesc">${data.brief}</div><div class="wosec">Tasks (${data.O.length})</div><ol class="wotasks">${data.O.map(o => `<li>${o.t}</li>`).join('')}</ol><div class="wosec">Material on site</div>${woMaterialsHTML(data.p)}</div><p style="color:var(--tx3);font-size:12px">${WO_DIFFS[lv.course].name} work order ${woInfo(lv.n).j + 1} of ${WO_PER} · ${lv.typeName}. Tick off the tasks on the sheet – it stays open on the right. Hints and mistakes reduce your stars.</p>`, [{ label: '📖 Lesson', act: 'lesson', arg: lv.chapter.lesson }, { label: 'Accept the job', act: 'closeModal', pri: true }]);
  const ch = lv.chapter, who = CAST[ch.who], ik = lv.inst ? 'i' + ch.n : lv.trouble ? 't' + ch.n : lv.course ? `c${lv.course}.${ch.n}` : ch.n;
  const first = !SAVE.intro[ik];
  const body = `${first ? `<div class="storybox" style="border:0;padding:0"><div class="av" style="background:${who.col}">${who.av}</div><div><b>${lv.inst ? 'Installer chapter' : lv.trouble ? 'Troubleshooting subject' : (lv.course ? COURSES[lv.course].name + ' – chapter' : 'Chapter')} ${ch.n}: ${ch.title}</b><p>${ch.intro}</p>${lv.course === 1 || lv.course === 2 ? `<p class="sub">${COURSES[lv.course].sub}</p>` : ''}</div></div><hr>` : ''}<div class="brief"><div class="av" style="background:${who.col}">${who.av}</div><div class="bt"><div class="who">${who.name} · ${who.role}</div>${data.brief}</div></div>${lv.guided ? '<p class="warn">Guided level: step-by-step instructions are shown under every objective.</p>' : ''}<p style="color:var(--tx3);font-size:12px">${lv.inst ? `Installer level ${lv.n} of ${INST_TOTAL}` : `${lv.trouble ? 'Troubleshooting' : COURSES[lv.course].name} · level ${localN(lv.n)} of ${COURSE_LEVELS}`} · ${lv.typeName}${lv.milestone ? ' · Milestone' : ''}. Need help? Use 💡 Hint or 📖 Lesson. Hints and mistakes reduce your stars.</p>`;
  SAVE.intro[ik] = true; persist();
  modal(`${lv.inst ? 'Level ' + lv.n : lv.title.replace(/  .*/, '')} – ${lv.typeName}`, body, [{ label: '📖 Lesson', act: 'lesson', arg: ch.lesson }, { label: "Let's go!", act: 'closeModal', pri: true }]);
}
/* stars: Medium takes a star from 2 mistakes, Advanced from the first mistake or hint */
function starsNow() {
  const c = A.level && !A.level.inst ? A.level.course || 0 : 0;
  if (c === 2) return Math.max(1, 3 - (A.mistakes >= 1 ? 1 : 0) - (A.hints >= 1 ? 1 : 0) - (A.mistakes >= 4 || A.hints >= 2 ? 1 : 0));
  if (c === 1) return Math.max(1, 3 - (A.hints > 0 ? 1 : 0) - (A.mistakes >= 2 ? 1 : 0) - (A.hints >= 3 ? 1 : 0));
  return Math.max(1, 3 - (A.hints > 0 ? 1 : 0) - (A.mistakes >= 3 ? 1 : 0) - (A.hints >= 4 ? 1 : 0));
}
function finishLevel(stars) {
  const inst = !!A.level.inst, bag = inst ? SAVE.inst : SAVE.levels;
  const n = A.level.n, prev = bag[n] || 0;
  bag[n] = Math.max(prev, stars); persist();
  if (document.pointerLockElement) document.exitPointerLock();
  const nextN = inst ? (n < INST_TOTAL ? n + 1 : null) : A.level.wo ? ((n - WO_BASE) % WO_PER !== 0 ? n + 1 : null) : n % COURSE_LEVELS !== 0 ? n + 1 : null;
  const chapEnd = !A.level.wo && n % 100 === 0;
  const who = CAST[A.level.chapter.who];
  const praise = U.pick(Math.random, ['Excellent work!', 'That is how a professional does it.', 'The client is happy!', 'Clean job – well done.', 'Perfect. On to the next one!']);
  const body = `<div style="text-align:center"><div style="font-size:42px;color:#f0a800;letter-spacing:4px">${'★'.repeat(stars)}${'<span style="color:#d5dbe1">★</span>'.repeat(3 - stars)}</div><h2 style="margin:6px 0">${inst ? 'Level ' + n : E(A.level.title.replace(/  .*/, ''))} complete!</h2><p>${praise}</p><p style="color:var(--tx3)">Mistakes: ${A.mistakes} · Hints: ${A.hints}</p></div><div class="brief"><div class="av" style="background:${who.col}">${who.av}</div><div class="bt"><div class="who">${who.name}</div>${!inst && n % COURSE_LEVELS === 0 ? `You finished the complete <b>${A.level.trouble ? 'Troubleshooting track' : COURSES[A.level.course].name}</b>! Your certificate is in your profile.` : chapEnd ? `You finished ${inst ? 'installer chapter' : A.level.trouble ? 'troubleshooting subject' : 'chapter'} ${A.level.chapter.n}!${inst ? '' : ` Your new rank: <b>${rank()}</b>.`}` : 'Ready for the next job?'}</div></div>`;
  modal('Mission accomplished', body, [{ label: 'Overview', act: 'goHome' }, { label: 'Replay', act: 'restartLevel' }, ...(nextN && (inst ? instUnlocked(nextN) : lvUnlocked(nextN)) ? [{ label: 'Next level ▶', act: inst ? 'startInst' : 'startLevel', arg: String(nextN), pri: true }] : [])]);
}
function levelComplete() { if (A.level && (A.screen === 'work' || A.screen === 'fp')) finishLevel(starsNow()); }
function startInstLevel(n) {
  const lv = getInstLevel(n), data = lv.make();
  FP.stop();
  A.level = lv; A.lvData = data; A.p = data.p; A.p.rt = A.p.rt || {}; A.mistakes = 0; A.hints = 0; A.done = false; A.revealed = new Set(); A.seen = new Set(); A.monitor = []; A.msgs = []; A.tgCount = 0;
  A.sandboxId = null; A.modal = null; A.waitProg = null; A.sel = null; A.pend = null; A.instSel = null; A.wireColor = 'brown';
  A.screen = 'fp'; evaluate(); render(); showIntro(lv, data);
}

/* ----------------------------- Sandbox / IO ------------------------------ */
function saveSandbox() { const pr = store.get(PROJ_KEY, {}); pr[A.sandboxId] = { name: A.p.name, updated: Date.now(), data: A.p }; store.set(PROJ_KEY, pr); }
function openSandbox(id, p) {
  A.level = null; A.lvData = null; A.quiz = null; A.sandboxId = id; A.p = p; A.screen = 'work'; LAY.resetProject(); A.view = 'buildings'; A.sel = null; A.monitor = []; A.msgs = []; A.ribbon = 'edit'; A.rightTab = 'catalog';
  p.rt = p.rt || {}; saveSandbox(); render();
}
function demoProject() {
  const r = U.rng(4242);
  const S = build(r, { title: 'Demo – Family house', rooms: 4, funcs: [{ kind: 'switch', status: true }, { kind: 'dim', status: true }, { kind: 'blind' }, { kind: 'heat' }, { kind: 'switch' }, { kind: 'presence' }, { kind: 'blind' }, { kind: 'switch', status: true }], gas: true, links: true, ia: true, wired: true, programmed: true, central: true });
  S.p.autoIA = true; return S.p;
}
function download(name, text) {
  if (window.KNXAndroid && window.KNXAndroid.saveFile) { window.KNXAndroid.saveFile(name, text); return; }   // Android app: system "Save as" dialog
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
function readFile(input, cb) { const f = input.files[0]; if (!f) return; const fr = new FileReader(); fr.onload = () => { try { cb(JSON.parse(fr.result)); } catch (e) { toast('Could not read file: ' + e.message, 'err'); } }; fr.readAsText(f); }
