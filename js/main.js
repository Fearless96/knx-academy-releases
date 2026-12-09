/* =====================================================================
   KNX Academy – actions, dialogs, drag & drop, timers, startup
   ===================================================================== */
'use strict';

const split = a => String(a || '').split('|');
const selOf = () => A.psel || A.sel || {};
function lessonModal(id) {
  const i = Math.max(0, LESSONS.findIndex(l => l.id === id));
  const l = LESSONS[i];
  modal('KNX Handbook', `<div style="display:grid;grid-template-columns:200px 1fr;gap:14px"><div class="llist">${LESSONS.map((x, j) => `<div class="li ${j === i ? 'on' : ''}" data-act="lesson" data-arg="${x.id}" style="font-size:12px">${x.title}</div>`).join('')}</div><div class="lesson"><h2>${l.title}</h2>${l.body}${lessonQuestionsHTML(l.id)}</div></div>`, [{ label: 'Close', act: 'closeModal', pri: true }], { wide: true });
}
const dptOptions = (sel, allowNone = true) => `${allowNone ? '<option value="">— not defined —</option>' : ''}${Object.keys(DPT).filter(k => DPT[k].main).map(k => `<option value="${k}" ${sel === k ? 'selected' : ''}>${DPT.label(k)} (${DPT[k].len})</option>`).join('')}`;

function curMainMiddle() {
  const s = selOf(), p = A.p;
  if (s.t === 'middle') return s.id.split('/').map(Number);
  if (s.t === 'ga') { const g = P.ga(p, s.id); return g ? [g.main, g.middle] : null; }
  if (s.t === 'main') { const m = p.middles.find(x => x.main == s.id); return m ? [m.main, m.num] : null; }
  return null;
}
function removeGA(g) { const p = A.p; for (const d of p.devices) for (const k in d.links) d.links[k] = d.links[k].filter(x => x !== g.id); p.gas = p.gas.filter(x => x !== g); }

const ACT = {
  /* ---- home ---- */
  homeTab: a => { A.homeTab = a; render(); },
  chapSel: a => { A.chapSel = +a; render(); },
  tChapSel: a => { A.tChap = +a; render(); },
  /* Story Mode: Starter / Medium / Advanced – stays on the same chapter if it is open there */
  courseSel: a => { const i = +a, same = i * 11 + (A.chapSel % 11); let c = chapUnlocked(same) ? same : i * 11; if (c === i * 11) for (let x = i * 11; x < i * 11 + 11; x++) if (chapUnlocked(x)) c = x; A.chapSel = chapUnlocked(same) ? same : c; SAVE.course = i; persist(); render(); },
  lessonSel: a => { A.lessonSel = +a; render(); },
  lesson: a => { if (A.screen === 'home') { A.homeTab = 'handbook'; A.lessonSel = Math.max(0, LESSONS.findIndex(l => l.id === a)); A.modal = null; render(); } else lessonModal(a); },
  handbook: () => lessonModal(A.level ? A.level.chapter.lesson : 'intro'),
  startInst: a => { const n = +a; if (!instUnlocked(n)) return toast('This level is still locked.', 'warn'); A.instChap = Math.floor((n - 1) / 100); startInstLevel(n); },
  instChap: a => { A.instChap = +a; render(); },
  startLevel: a => { const n = +a; if (!lvUnlocked(n)) return toast('This level is still locked.', 'warn'); const c = Math.floor((n - 1) / 100); if (n > ALL_LEVELS) { A.woDiff = woInfo(n).diff; A.woPage = Math.floor(woInfo(n).batch / WO_PAGE); } else if (c >= 33) A.tChap = c; else A.chapSel = c; startLevel(n); },
  kpOpen: a => KNXPROJ.finish(a),
  woDiff: a => { A.woDiff = +a; A.woPage = null; render(); },
  woPage: a => { A.woPage = +a; render(); },
  woAsp: a => { A.woAsp = a; render(); },
  goHome: () => { A.modal = null; A.waitProg = null; if (A.level && A.level.inst) { A.instChap = Math.floor((A.level.n - 1) / 100); A.homeTab = 'installer'; } else if (A.level && A.level.wo) { A.woDiff = A.level.course; A.woPage = Math.floor(woInfo(A.level.n).batch / WO_PAGE); A.homeTab = 'orders'; } else if (A.level) { const c = Math.floor((A.level.n - 1) / 100); if (c >= 33) { A.tChap = c; A.homeTab = 'trouble'; } else A.chapSel = c; } A.screen = 'home'; A.level = null; A.lvData = null; A.quiz = null; render(); },
  quitLevel: () => ACT.goHome(),
  restartLevel: () => { if (A.level) (A.level.inst ? startInstLevel : startLevel)(A.level.n); },
  newProj: () => modal('New project', `<div class="frm"><label>Project name</label><input type="text" id="npName" value="My KNX house" autofocus><label>Automatic addresses</label><label><input type="checkbox" id="npAuto" checked> Assign individual addresses automatically</label></div><p style="color:var(--tx3);font-size:12px">The project starts with one building, a ground floor, Area 1 with main line 1.0 and line 1.1.</p>`, [{ label: 'Cancel', act: 'closeModal' }, { label: 'Create', act: 'doNewProj', pri: true }]),
  doNewProj: () => {
    const p = newProject(val('npName') || 'New project'); p.autoIA = document.getElementById('npAuto').checked;
    P.addSpace(p, 'room', 'Living room', p.spaces[1].id); P.addSpace(p, 'dist', 'Distribution board', p.spaces[1].id);
    A.modal = null; openSandbox(U.uid('pr'), p);
  },
  demoProj: () => openSandbox(U.uid('pr'), demoProject()),
  fp3d: () => {
    if (!A.p || A.level) return;
    if (A.p.inst && A.p.inst.started) { instSync(A.p); FP.stop(); A.screen = 'fp'; A.seen = A.seen || new Set(); commit(); return; }
    const wired = A.p.wires.length > 0, n = A.p.devices.length;
    modal('3D Installer – ' + E(A.p.name), `<p>Walk through the building in first person and install this project: distribution board, DIN rails, devices, cables and every core.</p>
      <ul style="line-height:1.6"><li><b>${n}</b> device${n === 1 ? '' : 's'} from the project, ${A.p.spaces.filter(s => s.type === 'room' || s.type === 'corridor').length} room${A.p.spaces.filter(s => s.type === 'room' || s.type === 'corridor').length === 1 ? '' : 's'}</li><li>Devices without a room are waiting in the utility room.</li><li>Rooms and devices you add later in the ETS view appear in 3D next time.</li></ul>
      ${wired ? '<p>The project already has wiring from the Cabinet view. You can keep it (everything counts as installed and works), or start in an empty building.</p>' : ''}
      <p style="font-size:12px;color:var(--tx3)">Controls: WASD walk · mouse look · E use · F terminals · Q remove · B van · Tab project · 1–7 tools.</p>`,
      [{ label: 'Cancel', act: 'closeModal' }, ...(wired ? [{ label: 'Keep my wiring', act: 'fp3dStart', arg: 'keep' }] : []), { label: 'Start in an empty building', act: 'fp3dStart', arg: 'fresh', pri: true }]);
  },
  fp3dStart: a => { A.modal = null; instStart(A.p, a); FP.stop(); A.screen = 'fp'; A.seen = A.seen || new Set(); commit(); },
  openProj3d: a => { ACT.openProj(a); ACT.fp3d(); },
  openProj: a => { const pr = store.get(PROJ_KEY, {}); if (pr[a]) openSandbox(a, pr[a].data); },
  delProj: a => modal('Delete project', 'Delete this project permanently?', [{ label: 'Cancel', act: 'closeModal' }, { label: 'Delete', act: 'doDelProj', arg: a, pri: true }]),
  doDelProj: a => { const pr = store.get(PROJ_KEY, {}); delete pr[a]; store.set(PROJ_KEY, pr); A.modal = null; render(); },
  exportProj: a => {
    const pr = store.get(PROJ_KEY, {}); if (!pr[a]) return;
    const data = Object.assign({}, pr[a].data), own = {};
    for (const d of data.devices || []) if (SAVE.customCat && SAVE.customCat[d.cat]) own[d.cat] = SAVE.customCat[d.cat];   // own products travel with the project
    if (Object.keys(own).length) data.customCat = own;
    download(pr[a].name.replace(/[^\w-]+/g, '_') + '.knxa.json', JSON.stringify(data, null, 1));
  },
  exportCur: () => download(A.p.name.replace(/[^\w-]+/g, '_') + '.knxa.json', JSON.stringify(A.p, null, 1)),
  saveProj: () => { if (A.sandboxId) { saveSandbox(); toast('Project saved.', 'ok'); } },
  exportSave: () => download('knx-academy-progress.json', JSON.stringify(SYNC.pack())),   // sync file: progress + free-practice projects
  resetSave: () => modal('Reset progress', 'This deletes all stars and level progress. Continue?', [{ label: 'Cancel', act: 'closeModal' }, { label: 'Reset', act: 'doReset', pri: true }]),
  doReset: () => { SAVE = { v: 4, levels: {}, intro: {}, unlockAll: false, name: SAVE.name, recentQ: [], unlockHash: SAVE.unlockHash }; persist(); A.modal = null; render(); },
  /* ---- quiz ---- */
  answer: a => {
    const Q = A.quiz, q = Q.qs[Q.i], i = +a;
    if (Q.solved || Q.state[i]) return;
    if (i === q.answer) { Q.state[i] = 'right'; Q.solved = true; Q.first[Q.i] = !Q.qWrong; Q.feedback = '✓ <b>Correct!</b> ' + (q.full ? `<i>${q.full}</i>. ` : '') + q.explain; }
    else { Q.state[i] = 'wrong'; Q.qWrong = true; Q.wrong++; A.mistakes++; Q.feedback = '✗ <b>Not correct</b> – think again and choose another answer.'; }
    render();
  },
  nextQ: () => {
    const Q = A.quiz;
    if (Q.i + 1 < Q.qs.length) { Q.i++; Q.state = {}; Q.solved = false; Q.qWrong = false; Q.feedback = ''; render(); return; }
    finishLevel(Q.wrong === 0 ? 3 : Q.wrong <= 2 ? 2 : 1);
  },
  /* ---- workspace chrome ---- */
  closeModal: () => { if (A.modal && A.modal.locked) return; A.modal = null; render(); },
  updCheck: () => { A.modal = null; UPD.check(true); },
  updDialog: () => UPD.dialog(),
  updInstall: () => UPD.install(),
  updSkip: () => { SAVE.skipVersion = UPD.state.info && UPD.state.info.version; persist(); A.modal = null; render(); },
  updUnskip: () => { delete SAVE.skipVersion; persist(); render(); },
  ribbon: a => { A.ribbon = a; render(); },
  view: a => { A.view = a; A.pend = null; if (A.sel && A.sel.t !== 'dev' && !{ buildings: ['space', 'broot'], topology: ['line', 'area', 'troot', 'unass'], groups: ['ga', 'main', 'middle', 'groot'] }[a]?.includes(A.sel.t)) A.sel = null; render(); },
  rightTab: a => { if (A.lay && A.lay.dock === 'none') { A.lay.dock = 'tabs'; LAY.save(); } A.rightTab = a; render(); },
  toggleBottom: () => { A.bottomOpen = !A.bottomOpen; render(); },
  bottomTab: a => { A.bottomTab = a; A.bottomOpen = true; render(); },
  toggleMission: () => { A.missionOpen = !A.missionOpen; render(); },
  tog: (a, el, e) => { e.stopPropagation(); const def = el.dataset.def === '1'; const open = A.open.has(a) ? true : A.open.has('!' + a) ? false : def; A.open.delete(a); A.open.delete('!' + a); A.open.add(open ? '!' + a : a); render(); },
  sel: (a, el, e) => { if (e.target.closest('[data-act="tog"]')) return; const [t, id] = a.split(/:(.*)/s); A.sel = { t, id }; A.psel = A.sel; if (t === 'dev') { A.devTab = A.devTab || 'objects'; A.paramPage = 0; } if (t === 'ga' && A.view !== 'groups' && el.closest('.content')) { /* stay */ } if (A.lay.dock === 'tabs') A.rightTab = 'props'; render(); },
  closeDev: () => { const d = selDev(); A.sel = d && d.space && A.view === 'buildings' ? { t: 'space', id: d.space } : d && d.line && A.view === 'topology' ? { t: 'line', id: d.line } : null; render(); },
  devTab: a => { A.devTab = a; render(); },
  paramPage: a => { A.paramPage = +a; render(); },
  hint: () => {
    if (!A.level || !A.lvData || !A.lvData.O) return;
    if (A.lvData.faults && !A.revealed.has('f')) { A.revealed.add('f'); A.hints++; A.missionOpen = true; render(); return; }
    const i = A.lvData.O.findIndex((o, j) => o.how && !A.objDone[j] && !A.revealed.has(j));
    if (i < 0 || A.level.guided) return toast('No more hints – all instructions are visible. Read the lesson (📖) for background.', 'warn');
    A.revealed.add(i); A.hints++; A.missionOpen = true; render();
  },
  reveal: a => { A.revealed.add(+a); A.hints++; render(); },
  showBrief: () => showIntro(A.level, A.lvData),
  shortcuts: () => modal('How to use the workspace', `<ul style="line-height:1.6"><li><b>Buildings / Topology / Group Addresses</b>: tree on the left, contents in the middle, <b>Properties</b> on the right.</li><li><b>Catalog</b> (right panel): select a room or line, then click ＋ or drag a product onto the tree.</li><li>Click a device to open its <b>Group Objects</b> and <b>Parameters</b>. Drag a group object onto a group address to link it, or use <b>Link</b>.</li><li><b>Cabinet & Wiring</b>: pick a wire colour, click two terminals. Click a wire to delete it.</li><li><b>Commissioning</b> menu: bus connection, download individual address (press the programming button!), download application.</li><li><b>Building Simulator</b>: operate the real building. The <b>Group Monitor</b> shows every telegram.</li><li>Keys: <b>Del</b> deletes the selection, <b>Esc</b> cancels.</li></ul>`),
  /* ---- edit ---- */
  /* ETS6-style "Add building parts": name every floor / room on its own line, ＋ adds a line */
  addSpace: a => {
    const p = A.p, s = selOf();
    let parent = s.t === 'space' ? P.space(p, s.id) : null;
    if (parent && (parent.type === 'room' || parent.type === 'dist' || parent.type === 'corridor')) parent = P.space(p, parent.parent);
    if (!parent || (parent.type === 'building' && p.spaces.some(x => x.type === 'floor'))) parent = parent && parent.type === 'floor' ? parent : (p.spaces.find(x => x.type === 'floor') || p.spaces.find(x => x.type === 'building'));
    A.spKind = a; A.spMode = SAVE.spMode || 'list';
    A.spl = { kind: a === 'floor' ? 'floor' : 'room', parent: parent && parent.id, rows: [a === 'floor' ? { type: 'floor', name: ACT.splNextFloor([]), kids: [] } : { type: a, name: a === 'dist' ? 'Distribution board' : '', kids: [] }] };
    A.splFocus = '0';
    ACT.spOpen();
  },
  splNextFloor: pending => {
    const STDF = ['Ground floor', 'First floor', 'Second floor', 'Third floor', 'Fourth floor', 'Fifth floor', 'Sixth floor', 'Seventh floor', 'Eighth floor', 'Ninth floor', 'Tenth floor'];
    const used = new Set([...A.p.spaces.filter(x => x.type === 'floor').map(x => x.name.toLowerCase()), ...pending.map(n => (n || '').toLowerCase())]);
    return STDF.find(x => !used.has(x.toLowerCase())) || '';
  },
  spOpen: () => {
    const a = A.spKind, list = A.spMode !== 'series';
    const label = { floor: 'Floors', room: 'Rooms', dist: 'Distribution boards', corridor: 'Corridors' }[a];
    const tabs = `<div class="tabs2" style="margin:-16px -16px 12px;padding:0 16px"><div class="t ${list ? 'on' : ''}" data-act="spMode" data-arg="list">Name each part</div><div class="t ${list ? '' : 'on'}" data-act="spMode" data-arg="series">Numbered series</div></div>`;
    modal(`Add ${label}`, tabs + (list ? ACT.splBody() : ACT.spSeriesBody(a)), [{ label: 'Cancel', act: 'closeModal' }, { label: 'Add', act: 'doAddSpace', arg: a, pri: true }], { wide: true });
    if (!list) { setTimeout(ACT.spPreview, 0); return; }
    const f = document.querySelector(`[data-spl-name="${A.splFocus}"]`);
    if (f) { f.focus(); f.select(); }
  },
  spMode: a => { ACT.splSync(); A.spMode = a; SAVE.spMode = a; persist(); ACT.spOpen(); },
  splBody: () => {
    const L = A.spl, p = A.p;
    const TYPES = [['room', 'Room'], ['corridor', 'Corridor'], ['dist', 'Distribution board']];
    const row = (key, depth, it, isFloor) => `<div class="spl-row" style="margin-left:${depth * 30}px">
      <span class="spl-ic">${isFloor ? ic('floor') : ic(it.type === 'dist' ? 'dist' : 'room')}</span>
      ${isFloor ? '<span class="spl-type">Floor</span>' : `<select data-spl-type="${key}">${TYPES.map(([v, l]) => `<option value="${v}" ${it.type === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`}
      <input type="text" class="spl-name" data-spl-name="${key}" ${key === '0' ? 'id="spN"' : ''} value="${E(it.name)}" placeholder="${isFloor ? 'Floor name, e.g. First floor' : it.type === 'dist' ? 'e.g. Distribution board' : 'Room name, e.g. Kitchen'}">
      ${isFloor ? `<button class="btn sm" data-act="splAdd" data-arg="${key}.+" title="Add a room on this floor">＋ Room</button><button class="btn sm" data-act="splAdd" data-arg="${key}" title="Add another floor">＋ Floor</button>` : `<button class="btn sm spl-plus" data-act="splAdd" data-arg="${key}" title="Add a line below (Enter)">＋</button>`}
      <button class="btn sm dang" data-act="splDel" data-arg="${key}" title="Remove this line">✕</button></div>`;
    let rows = '';
    L.rows.forEach((r, i) => { rows += row(String(i), 0, r, L.kind === 'floor'); (r.kids || []).forEach((k, j) => { rows += row(i + '.' + j, 1, k, false); }); });
    const targets = p.spaces.filter(x => x.type === 'building' || x.type === 'floor');
    const nF = L.kind === 'floor' ? L.rows.length : 0, nR = L.kind === 'floor' ? L.rows.reduce((a, r) => a + r.kids.length, 0) : L.rows.length;
    return `${L.kind === 'floor' ? '' : `<div class="frm" style="margin-bottom:10px"><label>Add to</label><select id="splParent">${targets.map(x => `<option value="${x.id}" ${L.parent === x.id ? 'selected' : ''}>${x.type === 'building' ? 'Building: ' : ''}${E(x.name)}</option>`).join('')}</select></div>`}
      <div class="spl-list" data-sk="spl">${rows}</div>
      <div style="display:flex;gap:8px;align-items:center;margin-top:8px"><button class="btn sm" data-act="splAdd" data-arg="end">＋ ${L.kind === 'floor' ? 'Floor' : 'Line'}</button><span id="splCount" style="font-size:12px;color:var(--tx3)">${nF ? `${nF} floor${nF > 1 ? 's' : ''}, ` : ''}${nR} room${nR === 1 ? '' : 's'}</span><span style="flex:1"></span><span style="font-size:11.5px;color:var(--tx3)"><b>Enter</b> = new line · <b>Ctrl+Enter</b> = add all · empty lines are ignored</span></div>`;
  },
  /* copy what was typed back into the dialog state */
  splSync: () => {
    if (!A.spl) return;
    document.querySelectorAll('[data-spl-name]').forEach(e => { const it = ACT.splItem(e.dataset.splName); if (it) it.name = e.value; });
    document.querySelectorAll('[data-spl-type]').forEach(e => { const it = ACT.splItem(e.dataset.splType); if (it) it.type = e.value; });
    const pe = document.getElementById('splParent'); if (pe) A.spl.parent = pe.value;
  },
  splItem: key => { const [i, j] = String(key).split('.'); const r = A.spl.rows[+i]; return j == null ? r : r && r.kids[+j]; },
  splAdd: a => {
    ACT.splSync();
    const L = A.spl, room = t => ({ type: t || 'room', name: '', kids: [] });
    if (a === 'end') {
      if (L.kind === 'floor') { L.rows.push({ type: 'floor', name: ACT.splNextFloor(L.rows.map(r => r.name)), kids: [] }); A.splFocus = String(L.rows.length - 1); }
      else { L.rows.push(room(L.rows.length ? L.rows[L.rows.length - 1].type : A.spKind)); A.splFocus = String(L.rows.length - 1); }
    } else if (a.endsWith('.+')) { const i = +a.split('.')[0]; L.rows[i].kids.push(room()); A.splFocus = i + '.' + (L.rows[i].kids.length - 1); }
    else if (a.includes('.')) { const [i, j] = a.split('.').map(Number); L.rows[i].kids.splice(j + 1, 0, room(L.rows[i].kids[j].type)); A.splFocus = i + '.' + (j + 1); }
    else { const i = +a; if (L.kind === 'floor') L.rows.splice(i + 1, 0, { type: 'floor', name: ACT.splNextFloor(L.rows.map(r => r.name)), kids: [] }); else L.rows.splice(i + 1, 0, room(L.rows[i].type)); A.splFocus = String(i + 1); }
    ACT.spOpen();
  },
  splDel: a => {
    ACT.splSync();
    const L = A.spl;
    if (a.includes('.')) { const [i, j] = a.split('.').map(Number); L.rows[i].kids.splice(j, 1); A.splFocus = j > 0 ? i + '.' + (j - 1) : String(i); }
    else { L.rows.splice(+a, 1); if (!L.rows.length) L.rows.push(L.kind === 'floor' ? { type: 'floor', name: ACT.splNextFloor([]), kids: [] } : { type: A.spKind, name: '', kids: [] }); A.splFocus = String(Math.max(0, +a - 1)); }
    ACT.spOpen();
  },
  splCreate: () => {
    ACT.splSync();
    const p = A.p, L = A.spl, bld = p.spaces.find(x => x.type === 'building');
    const nm = s => (s || '').trim();
    let first = null, total = 0;
    if (L.kind === 'floor') {
      const rows = L.rows.filter(r => nm(r.name) || r.kids.some(k => nm(k.name)));
      if (!rows.length) return err('Enter at least one floor name.');
      if (rows.some(r => !nm(r.name))) return err('Every floor with rooms needs a name.');
      for (const r of rows) {
        const f = P.addSpace(p, 'floor', nm(r.name), bld.id); first = first || f; total++;
        for (const k of r.kids) if (nm(k.name)) { P.addSpace(p, k.type, nm(k.name), f.id); total++; }
      }
    } else {
      const parent = P.space(p, L.parent) || bld;
      const rows = L.rows.filter(r => nm(r.name));
      if (!rows.length) return err('Enter at least one name.');
      for (const r of rows) { const sp = P.addSpace(p, r.type, nm(r.name), parent.id); first = first || sp; total++; }
    }
    A.modal = null; A.spl = null; LAY.focusView('buildings'); A.sel = { t: 'space', id: first.id };
    msg(`Added ${total} building part${total > 1 ? 's' : ''}.`, 'ok'); if (total > 1) toast(`✓ ${total} building parts added`, 'ok');
    commit();
  },
  spSeriesBody: a => {
    const p = A.p, s = selOf();
    let parent = s.t === 'space' ? P.space(p, s.id) : null;
    if (parent && (parent.type === 'room' || parent.type === 'dist' || parent.type === 'corridor')) parent = P.space(p, parent.parent);
    if (!parent || (a !== 'floor' && parent.type === 'building' && p.spaces.some(x => x.type === 'floor'))) parent = parent && parent.type === 'floor' ? parent : (p.spaces.find(x => x.type === 'floor') || p.spaces.find(x => x.type === 'building'));
    const label = { floor: 'Floors', room: 'Rooms', dist: 'Distribution boards', corridor: 'Corridors' }[a];
    const STDF = ['Ground floor', 'First floor', 'Second floor', 'Third floor', 'Fourth floor', 'Fifth floor', 'Sixth floor', 'Seventh floor', 'Eighth floor', 'Ninth floor', 'Tenth floor'];
    const usedF = new Set(p.spaces.filter(x => x.type === 'floor').map(x => x.name.toLowerCase()));
    const def = { floor: STDF.find(x => !usedF.has(x.toLowerCase())) || 'Floor {n}', room: 'Room {n}', dist: 'Distribution board', corridor: 'Corridor {n}' }[a];
    const targets = p.spaces.filter(x => x.type === 'building' || x.type === 'floor');
    const fmtSel = `<select id="spFmt" data-sp><option value="1">1, 2, 3</option><option value="01">01, 02, 03</option><option value="001">001, 002, 003</option><option value="A">A, B, C</option></select>`;
    let body = `<div class="frm"><label>Type</label><select id="spType" data-sp>${['floor', 'room', 'corridor', 'dist'].map(t => `<option value="${t}" ${t === a ? 'selected' : ''}>${{ floor: 'Floor', room: 'Room', corridor: 'Corridor', dist: 'Distribution board' }[t]}</option>`).join('')}</select>
      <label>Number to add</label><input type="number" id="spCnt" min="1" max="50" value="1" data-sp>
      <label>Name</label><input type="text" id="spN" value="${def}" autofocus data-sp>
      <label>Numbering</label><div style="display:flex;gap:6px;align-items:center">${fmtSel}<span style="white-space:nowrap">start at</span><input type="number" id="spStart" min="0" max="999" value="1" style="width:70px" data-sp></div></div>
      <p style="font-size:11.5px;color:var(--tx3);margin:6px 0 0">Use <b>{n}</b> for the running number and <b>{f}</b> for the floor number (e.g. "Room {f}{n}" → 101, 102, 201 …). Without {n} the number is added at the end when you add more than one.</p>`;
    body += `<div id="spFloorOpts" style="${a === 'floor' ? '' : 'display:none'}"><div class="sec">Floors</div><label style="display:block;margin-bottom:6px"><input type="checkbox" id="spStd" data-sp> Use standard floor names (continues after the existing floors: Ground floor, First floor, …)</label><div class="frm"><label>Rooms per new floor</label><input type="number" id="spRooms" min="0" max="30" value="0" data-sp><label>Room name</label><input type="text" id="spRoomN" value="Room {f}{n:00}" data-sp><label>Distribution board</label><label><input type="checkbox" id="spDist" data-sp> add one on every new floor</label></div></div>`;
    body += `<div id="spTargetOpts" style="${a === 'floor' ? 'display:none' : ''}"><div class="sec">Add to <span style="font-weight:400;text-transform:none">(select several floors to add the same rooms to each)</span></div><div class="sp-targets">${targets.map(x => `<label><input type="checkbox" class="spPar" value="${x.id}" data-sp ${parent && parent.id === x.id ? 'checked' : ''}> ${x.type === 'building' ? '🏢' : '▤'} ${E(x.name)}</label>`).join('')}</div><label style="display:block;margin-top:6px"><input type="checkbox" id="spRestart" checked data-sp> Numbering starts again on every floor</label></div>`;
    body += `<div class="sec">Preview</div><div id="spPrev" class="sp-prev"></div>`;
    return body;
  },
  /* computes all building parts that the dialog will create */
  spPlan: () => {
    const p = A.p, num = id => { const e = document.getElementById(id); return e ? Math.max(0, parseInt(e.value, 10) || 0) : 0; };
    const type = val('spType') || 'room', cnt = Math.min(50, Math.max(1, num('spCnt'))), start = num('spStart'), fmt = val('spFmt') || '1';
    const f = (n, style) => style === 'A' ? (n <= 0 ? '0' : String.fromCharCode(64 + ((n - 1) % 26) + 1).repeat(Math.floor((n - 1) / 26) + 1)) : String(n).padStart(style.length, '0');
    const name = (pat, n, fl, many) => { let t = pat.replace(/\{n(?::(0+))?\}/g, (_, z) => f(n, z || fmt)).replace(/\{f\}/g, String(fl)); if (many && !/\{n/.test(pat)) t += ' ' + f(n, fmt); return t.trim(); };
    const floors = p.spaces.filter(x => x.type === 'floor');
    const out = [];
    if (type === 'floor') {
      const std = document.getElementById('spStd') && document.getElementById('spStd').checked;
      const STD = ['Ground floor', 'First floor', 'Second floor', 'Third floor', 'Fourth floor', 'Fifth floor', 'Sixth floor', 'Seventh floor', 'Eighth floor', 'Ninth floor', 'Tenth floor'];
      const used = new Set(floors.map(x => x.name.toLowerCase()));
      const free = STD.filter(x => !used.has(x.toLowerCase()));
      const rooms = Math.min(30, num('spRooms')), roomPat = val('spRoomN') || 'Room {n}', dist = document.getElementById('spDist') && document.getElementById('spDist').checked;
      for (let i = 0; i < cnt; i++) {
        const flNo = floors.length + i;
        const fname = std ? (free[i] || `Floor ${flNo}`) : name(val('spN') || 'Floor', start + i, flNo, cnt > 1);
        out.push({ type: 'floor', name: fname, parent: null, kids: [...Array.from({ length: rooms }, (_, j) => ({ type: 'room', name: name(roomPat, 1 + j, flNo, rooms > 1) })), ...(dist ? [{ type: 'dist', name: `Distribution board ${fname}` }] : [])] });
      }
    } else {
      const targets = [...document.querySelectorAll('.spPar:checked')].map(e => P.space(p, e.value)).filter(Boolean);
      const restart = !document.getElementById('spRestart') || document.getElementById('spRestart').checked;
      let n = start;
      for (const t of targets) {
        if (restart) n = start;
        const flNo = Math.max(0, floors.indexOf(t));
        for (let i = 0; i < cnt; i++, n++) out.push({ type, name: name(val('spN') || type, n, flNo, cnt > 1 || targets.length > 1 && !restart), parent: t });
      }
    }
    return out;
  },
  spPreview: () => {
    const box = document.getElementById('spPrev'); if (!box) return;
    const type = val('spType');
    document.getElementById('spFloorOpts').style.display = type === 'floor' ? '' : 'none';
    document.getElementById('spTargetOpts').style.display = type === 'floor' ? 'none' : '';
    const std = document.getElementById('spStd'); document.getElementById('spN').disabled = type === 'floor' && std && std.checked;
    const plan = ACT.spPlan();
    const total = plan.reduce((a, x) => a + 1 + (x.kids || []).length, 0);
    const dupes = new Set(); for (const x of plan) { const key = (x.parent ? x.parent.id : 'b') + '|' + x.name.toLowerCase(); if (dupes.has(key) || A.p.spaces.some(s => s.parent === (x.parent ? x.parent.id : null) && s.name.toLowerCase() === x.name.toLowerCase())) x.dup = true; dupes.add(key); }
    box.innerHTML = !plan.length ? '<span class="note">Select at least one floor (or the building) to add to.</span>' : `<div style="margin-bottom:4px"><b>${total}</b> building part${total > 1 ? 's' : ''} will be created${total > 200 ? ' – <span class="note">maximum is 200</span>' : ''}:</div>` + plan.slice(0, 60).map(x => `<div class="sp-pi">${x.type === 'floor' ? '▤' : x.type === 'dist' ? '⚡' : '▢'} ${E(x.name)}${x.parent ? ` <span style="color:var(--tx3)">in ${E(x.parent.name)}</span>` : ''}${x.dup ? ' <span class="note">(name already exists)</span>' : ''}${x.kids && x.kids.length ? `<div style="padding-left:18px;color:var(--tx2)">${x.kids.map(k => E(k.name)).join(', ')}</div>` : ''}</div>`).join('') + (plan.length > 60 ? `<div>… and ${plan.length - 60} more</div>` : '');
  },
  doAddSpace: a => {
    if (A.spMode !== 'series' && A.spl) return ACT.splCreate();
    const p = A.p, plan = ACT.spPlan();
    const total = plan.reduce((s, x) => s + 1 + (x.kids || []).length, 0);
    if (!plan.length) return err('Select at least one floor (or the building) to add to.');
    if (total > 200) return err('Too many building parts at once (maximum 200).');
    const bld = p.spaces.find(x => x.type === 'building');
    let first = null;
    for (const x of plan) {
      const sp = P.addSpace(p, x.type, x.name, x.parent ? x.parent.id : bld.id); first = first || sp;
      for (const k of x.kids || []) P.addSpace(p, k.type, k.name, sp.id);
    }
    A.modal = null; LAY.focusView('buildings'); A.sel = { t: 'space', id: first.id };
    msg(`Added ${total} building part${total > 1 ? 's' : ''}.`, 'ok'); if (total > 1) toast(`✓ ${total} building parts added`, 'ok');
    commit();
  },
  addArea: () => { const n = nextFree(A.p.areas.map(x => x.a), 1, 15); if (n == null) return err('All 15 areas are used.'); modal('Add Area', `<div class="frm"><label>Area number</label><input type="number" id="arN" min="1" max="15" value="${n}"><label>Name</label><input type="text" id="arName" value="Area ${n}" autofocus></div>`, [{ label: 'Cancel', act: 'closeModal' }, { label: 'Add', act: 'doAddArea', pri: true }]); },
  doAddArea: () => { const n = +val('arN'); if (!(n >= 1 && n <= 15)) return err('Area numbers are 1–15 (0 is the backbone).'); if (A.p.areas.some(x => x.a === n)) return err(`Area ${n} already exists.`); A.p.areas.push({ a: n, name: val('arName') || `Area ${n}` }); A.p.lines.push({ a: n, l: 0, name: `Main line ${n}.0` }); A.modal = null; LAY.focusView('topology'); A.sel = { t: 'area', id: String(n) }; commit(); },
  addLine: () => {
    const s = selOf(), p = A.p;
    let a = s.t === 'area' ? +s.id : s.t === 'line' ? +s.id.split('.')[0] : (p.areas[0] || {}).a;
    if (!a) return err('Create an area first.');
    const n = nextFree(p.lines.filter(l => l.a === a).map(l => l.l), 1, 15);
    if (n == null) return err(`Area ${a} already has 15 lines – the maximum.`);
    modal('Add Line', `<div class="frm"><label>Area</label><select id="lnA">${p.areas.map(x => `<option ${x.a === a ? 'selected' : ''}>${x.a}</option>`).join('')}</select><label>Line number</label><input type="number" id="lnN" min="0" max="15" value="${n}"><label>Name</label><input type="text" id="lnName" value="" placeholder="e.g. First floor" autofocus><label>Medium</label><select disabled><option>TP (twisted pair)</option></select></div><p style="font-size:12px;color:var(--tx3)">Line 0 is the main line of the area. Every line needs its own power supply and a line coupler x.y.0.</p>`, [{ label: 'Cancel', act: 'closeModal' }, { label: 'Add', act: 'doAddLine', pri: true }]);
  },
  doAddLine: () => { const a = +val('lnA'), l = +val('lnN'); if (!(l >= 0 && l <= 15)) return err('Line numbers are 0–15.'); if (A.p.lines.some(x => x.a === a && x.l === l)) return err(`Line ${a}.${l} already exists.`); A.p.lines.push({ a, l, name: `${l === 0 ? 'Main line' : 'Line'} ${a}.${l}${val('lnName') ? ' ' + val('lnName') : ''}` }); A.modal = null; LAY.focusView('topology'); A.sel = { t: 'line', id: `${a}.${l}` }; commit(); },
  addMain: () => { const n = nextFree(A.p.mains.map(m => m.num), 1, 31) ?? nextFree(A.p.mains.map(m => m.num), 0, 31); if (n == null) return err('All 32 main groups (0–31) are used.'); modal('Add Main Group', `<div class="frm"><label>Main group (0–31)</label><input type="number" id="mgN" min="0" max="31" value="${n}"><label>Name</label><input type="text" id="mgName" placeholder="e.g. Lighting" autofocus></div>`, [{ label: 'Cancel', act: 'closeModal' }, { label: 'Add', act: 'doAddMain', pri: true }]); },
  doAddMain: () => { const n = +val('mgN'); if (!(n >= 0 && n <= 31) || val('mgN') === '') return err('Main groups range from 0 to 31.'); if (A.p.mains.some(m => m.num === n)) return err(`Main group ${n} already exists.`); A.p.mains.push({ num: n, name: val('mgName') || `Main group ${n}` }); A.modal = null; LAY.focusView('groups'); A.sel = { t: 'main', id: String(n) }; commit(); },
  addMiddle: () => {
    const p = A.p, s = selOf(); if (!p.mains.length) return err('Create a main group first.');
    const m = s.t === 'main' ? +s.id : (curMainMiddle() || [p.mains[0].num])[0];
    const n = nextFree(p.middles.filter(x => x.main === m).map(x => x.num), 0, 7);
    modal('Add Middle Group', `<div class="frm"><label>Main group</label><select id="miM">${p.mains.map(x => `<option value="${x.num}" ${x.num === m ? 'selected' : ''}>${x.num} ${E(x.name)}</option>`).join('')}</select><label>Middle group (0–7)</label><input type="number" id="miN" min="0" max="7" value="${n ?? ''}"><label>Name</label><input type="text" id="miName" placeholder="e.g. Switching" autofocus></div>`, [{ label: 'Cancel', act: 'closeModal' }, { label: 'Add', act: 'doAddMiddle', pri: true }]);
  },
  doAddMiddle: () => { const m = +val('miM'), n = +val('miN'); if (!(n >= 0 && n <= 7) || val('miN') === '') return err('Middle groups range from 0 to 7.'); if (A.p.middles.some(x => x.main === m && x.num === n)) return err(`Middle group ${m}/${n} already exists.`); A.p.middles.push({ main: m, num: n, name: val('miName') || `Middle group ${m}/${n}` }); A.modal = null; LAY.focusView('groups'); A.sel = { t: 'middle', id: `${m}/${n}` }; commit(); },
  addGA: () => {
    const p = A.p; if (!p.middles.length) return err('Create a main group and a middle group first (3-level structure).');
    const mm = curMainMiddle() || [p.middles[0].main, p.middles[0].num];
    const sub = nextFree(p.gas.filter(g => g.main === mm[0] && g.middle === mm[1]).map(g => g.sub), 1, 255);
    modal('Add Group Address', `<div class="frm"><label>Middle group</label><select id="gaMM">${p.middles.slice().sort((a, b) => a.main - b.main || a.num - b.num).map(x => `<option value="${x.main}/${x.num}" ${x.main === mm[0] && x.num === mm[1] ? 'selected' : ''}>${x.main}/${x.num} ${E(x.name)}</option>`).join('')}</select><label>Sub address (0–255)</label><input type="number" id="gaS" min="0" max="255" value="${sub ?? ''}"><label>Name</label><input type="text" id="gaN" placeholder="e.g. Kitchen light switching" autofocus><label>Data type</label><select id="gaD">${dptOptions('')}</select></div>`, [{ label: 'Cancel', act: 'closeModal' }, { label: 'Add', act: 'doAddGA', pri: true }]);
  },
  doAddGA: () => {
    const [m, mi] = val('gaMM').split('/').map(Number), s = +val('gaS');
    if (!(s >= 0 && s <= 255) || val('gaS') === '') return err('Sub addresses range from 0 to 255.');
    if (m === 0 && mi === 0 && s === 0) return err('0/0/0 is reserved (broadcast) and cannot be used.');
    if (A.p.gas.some(g => g.main === m && g.middle === mi && g.sub === s)) return err(`Group address ${m}/${mi}/${s} already exists.`);
    const g = P.addGA(A.p, m, mi, s, val('gaN') || `New group address`, val('gaD') || null);
    A.modal = null; A.sel = { t: 'ga', id: g.id }; LAY.focusView('groups'); msg(`Group address ${ADDR.ga(g)} created.`, 'ok'); commit();
  },
  addDev: a => addDeviceFromCatalog(a),
  deleteSel: () => {
    const s = selOf(), p = A.p; if (!s.t) return;
    if (s.t === 'dev') { const d = P.dev(p, s.id); P.removeDevice(p, s.id); msg(`Deleted ${E(d.name)}.`); A.sel = null; }
    else if (s.t === 'space') { const sp = P.space(p, s.id); if (!sp.parent) return err('The building itself cannot be deleted.'); const ids = []; const rec = id => { ids.push(id); P.children(p, id).forEach(c => rec(c.id)); }; rec(sp.id); p.spaces = p.spaces.filter(x => !ids.includes(x.id)); p.devices.forEach(d => { if (ids.includes(d.space)) d.space = null; }); A.sel = null; }
    else if (s.t === 'line') { if (p.devices.some(d => d.line === s.id && CAT[d.cat].bus)) return err(`Line ${s.id} still contains devices. Move or delete them first.`); p.lines = p.lines.filter(l => `${l.a}.${l.l}` !== s.id); A.sel = null; }
    else if (s.t === 'ga') { removeGA(P.ga(p, s.id)); A.sel = null; }
    else if (s.t === 'middle') { const [m, mi] = s.id.split('/').map(Number); p.gas.filter(g => g.main === m && g.middle === mi).forEach(removeGA); p.middles = p.middles.filter(x => !(x.main === m && x.num === mi)); A.sel = null; }
    else if (s.t === 'main') { const m = +s.id; p.gas.filter(g => g.main === m).forEach(removeGA); p.middles = p.middles.filter(x => x.main !== m); p.mains = p.mains.filter(x => x.num !== m); A.sel = null; }
    else return;
    commit();
  },
  /* ---- links ---- */
  unlink: a => { const [id, key, gid] = split(a), d = P.dev(A.p, id); d.links[key] = (d.links[key] || []).filter(x => x !== gid); msg(`Association removed.`); commit(); },
  mkSend: a => { const [id, key, gid] = split(a), d = P.dev(A.p, id); d.links[key] = [gid, ...d.links[key].filter(x => x !== gid)]; msg(`${ADDR.ga(P.ga(A.p, gid))} is now the sending address.`); commit(); },
  linkDlg: a => {
    const [id, key] = split(a), d = P.dev(A.p, id), o = deviceObjects(d).find(x => x.key === key), p = A.p;
    const comp = p.gas.filter(g => !g.dpt || DPT[g.dpt].len === DPT[o.dpt].len).sort((x, y) => ADDR.toFree(x) - ADDR.toFree(y));
    const mm = p.middles[0];
    const sug = mm ? `${mm.main}/${mm.num}/${nextFree(p.gas.filter(g => g.main === mm.main && g.middle === mm.num).map(g => g.sub), 1, 255)}` : '1/0/1';
    modal(`Link object ${o.num}: ${E(o.name)} – ${E(o.func)}`, `<p>Object type: <b>${DPT.label(o.dpt)}</b> (${DPT[o.dpt].len}). Only group addresses with the same length can be linked.</p><div class="sec">Existing group address</div>${comp.length ? `<select id="lkGA" style="width:100%">${comp.map(g => `<option value="${g.id}">${ADDR.ga(g)} ${E(g.name)} ${g.dpt ? '(' + g.dpt + ')' : ''}</option>`).join('')}</select>` : '<p style="color:var(--tx3)">No compatible group address yet.</p>'}<div class="sec">…or create a new one</div><div class="frm"><label>Address</label><input type="text" id="lkAddr" class="mono" value="${sug}"><label>Name</label><input type="text" id="lkName" value="${E(d.name)} ${E(o.func)}"></div>`, [{ label: 'Cancel', act: 'closeModal' }, { label: 'Create & link', act: 'doLinkNew', arg: a }, ...(comp.length ? [{ label: 'Link', act: 'doLink', arg: a, pri: true }] : [])]);
  },
  doLink: a => { const [id, key] = split(a), d = P.dev(A.p, id), g = P.ga(A.p, val('lkGA')); A.modal = null; if (g) linkCO(d, key, g); commit(); },
  doLinkNew: a => {
    const [id, key] = split(a), d = P.dev(A.p, id), ga = ADDR.parseGA(val('lkAddr'));
    if (!ga) return err('Invalid group address. Use Main/Middle/Sub, e.g. 1/0/1 (main 0–31, middle 0–7, sub 0–255).');
    if (!ga.main && !ga.middle && !ga.sub) return err('0/0/0 is reserved.');
    let g = P.gaByAddr(A.p, ADDR.ga(ga));
    if (!g) g = P.addGA(A.p, ga.main, ga.middle, ga.sub, val('lkName') || 'New group address', null);
    A.modal = null; linkCO(d, key, g); commit();
  },
  /* ---- commissioning ---- */
  busConn: () => modal('Bus Connection', `<p>Select the interface used to connect the PC to the KNX bus:</p>${['USB Interface (USB)', 'IP Interface 192.168.1.50 (KNXnet/IP Tunneling)'].map(c => `<button class="btn" style="display:block;width:100%;text-align:left;margin-bottom:6px" data-act="setConn" data-arg="${c}">${ic('connect', 'width=16 height=16 style="vertical-align:-3px"')} ${c}${A.p.connection === c ? ' ✓' : ''}</button>`).join('')}<button class="btn dang" data-act="setConn" data-arg="">Disconnect</button>`, [{ label: 'Close', act: 'closeModal' }]),
  setConn: a => { A.p.connection = a || null; A.modal = null; msg(a ? `Connected via ${a}.` : 'Bus connection closed.', a ? 'ok' : ''); commit(); },
  dlIA: () => { const d = selDev(); if (!d) return toast('Select a device first.', 'warn'); dlIA(d); },
  dlApp: () => { const d = selDev(); if (!d) return toast('Select a device first.', 'warn'); dlApp(d); },
  dlFull: () => { const d = selDev(); if (!d) return toast('Select a device first.', 'warn'); if (P.status(A.p, d).adr) dlApp(d); else dlIA(d, x => dlApp(x)); },
  dlAll: () => dlAll(),
  cancelWait: () => { A.waitProg = null; A.waitThen = null; msg('Download cancelled.', 'warn'); render(); },
  progBtn: (a, el, e) => { e.stopPropagation(); toggleProg(a || (selDev() || {}).id); },
  unload: () => { const d = selDev(); if (!d) return; if (!checkCommon(d)) return; if (!busOk(d)) return err('Device not reachable.'); runOp(`Unloading ${d.ia}…`, 700, () => { d.loadedApp = null; msg(`Application of "${d.name}" unloaded.`, 'warn'); }); },
  /* ---- diagnostics ---- */
  diagProg: () => { const w = analyzeWiring(A.p); const l = A.p.devices.filter(d => d.prog && w.dev[d.id] && w.dev[d.id].bus === 'ok'); modal('Devices in programming mode', l.length ? `<p>${l.length} device(s) found in programming mode:</p><ul>${l.map(d => `<li><span class="mono">${d.loadedIA || '15.15.255'}</span> ${E(d.name)}</li>`).join('')}</ul>${l.length > 1 ? '<p class="warn">More than one device in programming mode – downloading an individual address is not possible!</p>' : ''}` : '<p>No device is in programming mode.</p>'); },
  diagIA: () => modal('Check individual address', `<div class="frm"><label>Address</label><input type="text" id="ckIA" class="mono" value="1.1.1" autofocus></div><p style="font-size:12px;color:var(--tx3)">Sends a request to the address and checks if a device answers.</p>`, [{ label: 'Close', act: 'closeModal' }, { label: 'Check', act: 'doDiagIA', pri: true }]),
  doDiagIA: () => { if (!A.p.connection) return err('No bus connection.'); const ia = ADDR.parseIA(val('ckIA')); if (!ia) return err('Invalid individual address.'); const w = analyzeWiring(A.p); const d = A.p.devices.find(x => x.loadedIA === ia.str && w.dev[x.id] && w.dev[x.id].bus === 'ok'); A.modal = null; modal('Check individual address', d ? `<p class="st-ok">✓ A device answers at ${ia.str}: <b>${E(d.name)}</b> (${CAT[d.cat].name}).</p>` : `<p class="st-no">✗ No device answers at ${ia.str}. The address is free.</p>`); },
  projCheck: () => {
    const p = A.p, out = [];
    const bus = p.devices.filter(d => CAT[d.cat].bus);
    bus.filter(d => !d.ia).forEach(d => out.push(['err', `"${d.name}" has no individual address.`]));
    const seen = {}; bus.forEach(d => { if (d.ia) { if (seen[d.ia]) out.push(['err', `Address ${d.ia} is used twice ("${seen[d.ia]}" and "${d.name}").`]); seen[d.ia] = d.name; } });
    bus.filter(d => d.ia && !isCouplerDev(d) && d.ia.endsWith('.0')).forEach(d => out.push(['err', `"${d.name}" uses device number 0 which is reserved for couplers.`]));
    bus.filter(d => isCouplerDev(d) && d.ia && !d.ia.endsWith('.0')).forEach(d => out.push(['err', `Coupler "${d.name}" must have device number 0.`]));
    p.lines.filter(l => l.l > 0).forEach(l => { const id = `${l.a}.${l.l}`, n = bus.filter(d => d.line === id).length; if (n && !p.devices.some(d => CAT[d.cat].psu && d.line === id)) out.push(['warn', `Line ${id} has ${n} devices but no power supply assigned.`]); if (n > 64) out.push(['warn', `Line ${id} has more than 64 devices – use a line repeater.`]); });
    p.gas.filter(g => !P.associations(p, g).length).forEach(g => out.push(['warn', `Group address ${ADDR.ga(g)} "${g.name}" has no associations.`]));
    p.gas.filter(g => !g.dpt).forEach(g => out.push(['warn', `Group address ${ADDR.ga(g)} has no data type.`]));
    for (const g of p.gas) { const as = P.associations(p, g); if (as.length && !as.some(a => a.sending && flagsOf(a.dev, a.obj.key).t)) out.push(['warn', `Nobody sends on ${ADDR.ga(g)} "${g.name}" (no sending object with T flag).`]); for (const a of as) if (g.dpt && a.obj.dpt !== g.dpt) out.push(['warn', `${ADDR.ga(g)}: object "${a.obj.func}" of "${a.dev.name}" has ${a.obj.dpt}, the group address ${g.dpt}.`]); }
    for (const d of bus) for (const o of deviceObjects(d)) { const f = flagsOf(d, o.key); if ((d.links[o.key] || []).length && !f.c) out.push(['err', `"${d.name}" object ${o.num} is linked but has no C flag.`]); }
    bus.forEach(d => { const s = P.status(p, d); if (!s.all) out.push(['info', `"${d.name}" has pending downloads (${['adr', 'prg', 'par', 'grp', 'cfg'].filter(k => !s[k]).map(k => k[0].toUpperCase() + k.slice(1)).join(', ')}).`]); });
    if (!p.connection) out.push(['info', 'No bus connection selected.']);
    modal('Project check', out.length ? out.map(([k, t]) => `<div class="msg ${k === 'err' ? 'err' : k === 'warn' ? 'warn' : ''}">${k === 'err' ? '⛔' : k === 'warn' ? '⚠' : 'ℹ'} ${E(t)}</div>`).join('') : '<p class="st-ok">✓ No problems found.</p>', [{ label: 'Close', act: 'closeModal', pri: true }], { wide: true });
  },
  wireCheck: () => {
    const w = analyzeWiring(A.p);
    const rows = A.p.devices.filter(d => CAT[d.cat].bus || CAT[d.cat].psu).map(d => `<tr><td>${E(d.name)}</td><td>${CAT[d.cat].psu ? (w.dev[d.id].mains ? '<span class="badge ok">fed</span>' : '<span class="badge no">no mains</span>') : busBadge(w.dev[d.id])}</td><td>${CAT[d.cat].kind === 'actuator' ? (w.dev[d.id].mains ? '<span class="badge ok">230 V</span>' : '<span class="badge no">missing</span>') : ''}</td></tr>`).join('');
    modal('Wiring check', `${w.errors.map(e => `<div class="msg err">⛔ ${e}</div>`).join('')}${[...new Set(w.warnings)].map(e => `<div class="msg warn">⚠ ${e}</div>`).join('')}${!w.errors.length && !w.warnings.length ? '<p class="st-ok">✓ No wiring errors.</p>' : ''}<table class="grid" style="margin-top:8px"><tr><th>Device</th><th>Bus</th><th>Mains</th></tr>${rows}</table>`, [{ label: 'Close', act: 'closeModal', pri: true }], { wide: true });
  },
  /* ---- wiring ---- */
  wireColor: a => { A.wireColor = a; render(); },
  term: a => {
    if (A.screen === 'fp') return FP.term(a);
    if (!A.pend) { A.pend = a; render(); return; }
    if (A.pend === a) { A.pend = null; render(); return; }
    const p = A.p, x = A.pend; A.pend = null;
    if (x.split(':')[0] === a.split(':')[0] && x !== a && x.split(':')[0] !== 'supply') { /* same device: allowed but unusual */ }
    if (p.wires.some(w => (w.a === x && w.b === a) || (w.a === a && w.b === x))) { toast('These terminals are already connected.', 'warn'); render(); return; }
    const before = analyzeWiring(p).errors.length;
    p.wires.push({ id: U.uid('w'), a: x, b: a, color: A.wireColor });
    const w = analyzeWiring(p);
    if (w.errors.length > before) err(w.errors[w.errors.length - 1]);
    else { const bad = p.wires[p.wires.length - 1].bad; if (bad) toast(`Wrong wire colour: ${WIRE_COLORS[A.wireColor].label.split(' – ')[0]} is not allowed here.`, 'warn'); }
    commit();
  },
  wireSel: a => {
    const now = Date.now(), last = A.wireClick; A.wireClick = { a, t: now };
    if (a && last && last.a === a && now - last.t < 450) { A.wireClick = null; return ACT.delWire(a); }   // double-click / double-tap removes
    A.selWire = a && A.selWire !== a ? a : null; drawWires(); refreshTerms();
  },
  delWire: a => {
    const i = A.p.wires.findIndex(x => x.id === a), w = A.p.wires[i];
    if (!w || w.internal) return;
    A.p.wires.splice(i, 1); A.selWire = null;
    A.lastDel = { w, i, p: A.p };
    toast(`Wire removed: ${E(termName(w.a))} → ${E(termName(w.b))}. <a href="#" data-act="undoWire" style="color:#9fe07a;font-weight:700">Undo</a>${A.touch ? '' : ' (Ctrl+Z)'}`, 'ok', 12000);
    commit();
  },
  undoWire: () => {
    const u = A.lastDel; A.lastDel = null;
    if (!u || u.p !== A.p || A.p.wires.some(x => x.id === u.w.id)) return;
    A.p.wires.splice(Math.min(u.i, A.p.wires.length), 0, u.w);
    document.querySelectorAll('.toast').forEach(t => t.remove());
    commit();
  },
  clearWires: () => modal('Remove all wires', 'Remove every wire in the cabinet?', [{ label: 'Cancel', act: 'closeModal' }, { label: 'Remove', act: 'doClearWires', pri: true }]),
  doClearWires: () => { A.p.wires = []; A.modal = null; commit(); },
  /* ---- simulator & monitor ---- */
  simPress: a => { const [id, X, act] = split(a), d = P.dev(A.p, id); const s = simRun(s => s.pressButton(d, X, act)); explainSilence(s, d, `channel ${X}`); render(); evaluate(); render(); },
  simPresence: a => { const [id, on] = split(a), d = P.dev(A.p, id); const s = simRun(s => { const c = s.cfg(d); s.state(d).co.out = +on; if (c && !(+on && c.params.mode === 'semi')) s.sendCO(d, 'out', +on); }); explainSilence(s, d, 'presence'); evaluate(); render(); },
  simSp: a => { const [id, dl] = split(a), d = P.dev(A.p, id); simRun(s => { const st = s.state(d), c = s.cfg(d); st.sp = (st.sp ?? (c ? +c.params.base : 21)) + +dl; s.rtcUpdate(d); }); evaluate(); render(); },
  simContact: a => { const [id, n] = split(a), d = P.dev(A.p, id); const st = (A.p.rt[id] = A.p.rt[id] || { co: {}, out: {}, bri: {}, pos: {}, tgt: {}, last: {} }); const cl = !((st.contacts || {})[n]); const s = simRun(s => s.contact(d, n, cl)); explainSilence(s, d, `input ${n}`); evaluate(); render(); },
  simRain: a => { const d = P.dev(A.p, a); simRun(s => { const st = s.state(d); s.measure(d, 'rain', (st.meas || {}).rain ? 0 : 1); }); evaluate(); render(); },
  simReset: () => { A.p.rt = {}; msg('Simulator states reset.'); render(); },
  monToggle: () => { A.monitorOn = !A.monitorOn; render(); },
  clearMon: () => { A.monitor = []; A.tgCount = 0; render(); },
  monWrite: () => {
    if (!A.p.connection) return err('No bus connection selected – the group monitor needs an interface.');
    const ga = val('mGA'), g = P.gaByAddr(A.p, ga); if (!g) return toast('Select a group address.', 'warn');
    let raw = val('mVal').trim().toLowerCase(), v;
    const m = DPT[g.dpt || '1.001'].main;
    if (m === 1) v = ['1', 'on', 'true', 'down', 'ein', 'aan'].includes(raw) ? 1 : 0;
    else if (m === 3) v = raw.startsWith('$') ? parseInt(raw.slice(1), 16) : parseInt(raw || '11', 10);
    else v = parseFloat(raw.replace(',', '.'));
    if (Number.isNaN(v)) return toast('Enter a valid value.', 'warn');
    simRun(s => s.writeGA(ga, v, '1.1.255')); evaluate(); render();
  },
  monRead: () => { if (!A.p.connection) return err('No bus connection selected.'); const ga = val('mGA'); if (!ga) return; simRun(s => { s.queue.push({ src: null, srcIA: '1.1.255', ga, value: null, type: 'GroupValueRead', dpt: (P.gaByAddr(A.p, ga) || {}).dpt }); }); render(); },
};

const CHG = {
  setName: el => { SAVE.name = el.value; persist(); render(); },
  autoUpdate: el => { SAVE.autoUpdate = el.checked; persist(); render(); },
  importSave: el => readFile(el, d => {   // merges: keeps the best of both devices, never removes progress (teacher settings are not imported)
    let res; try { res = SYNC.merge(d); } catch (e) { return toast('Could not open: ' + e.message, 'err'); }
    el.value = '';
    modal('✓ Progress combined', `<p>The progress from the file (${E(res.from)}) was added to this device:</p>${SYNC.report(res)}`, [{ label: 'OK', act: 'closeModal', pri: true }]);
  }),
  importKnxproj: el => { const f = el.files[0]; if (!f) return; const fr = new FileReader(); fr.onload = () => KNXPROJ.open(fr.result, f.name); fr.onerror = () => toast('Could not read the file.', 'err'); fr.readAsArrayBuffer(f); el.value = ''; },
  importProj: el => readFile(el, d => { if (d && d.devices && d.spaces) { if (d.customCat) { SAVE.customCat = Object.assign({}, d.customCat, SAVE.customCat || {}); delete d.customCat; persist(); PCAT.register(); } if (d.devices.some(x => !CAT[x.cat])) return toast('This project uses products that are not in this catalog.', 'err'); d.rt = {}; openSandbox(U.uid('pr'), d); toast('Project imported.', 'ok'); } else toast('This is not a KNX Academy project file.', 'err'); }),
  catSearch: el => { const idx = [...document.querySelectorAll('[data-chg="catSearch"]')].indexOf(el); A.catSearch = el.value; render(); const n = document.querySelectorAll('[data-chg="catSearch"]')[Math.max(0, idx)]; if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } },
  flag: el => { const [id, key, f] = split(el.dataset.arg), d = P.dev(A.p, id); const cur = Object.assign({}, flagsOf(d, key)); cur[f] = el.checked; d.flags[key] = cur; commit(); },
  param: el => {
    const [id, key] = split(el.dataset.arg), d = P.dev(A.p, id);
    const before = deviceObjects(d).map(o => o.key);
    d.params[key] = el.value;
    const after = new Set(deviceObjects(d).map(o => o.key));
    const lost = before.filter(k => !after.has(k) && (d.links[k] || []).length);
    for (const k of lost) delete d.links[k];
    if (lost.length) toast(`Group objects hidden by this parameter – their associations were removed (${lost.length}).`, 'warn');
    commit();
  },
  devName: el => { P.dev(A.p, el.dataset.arg).name = el.value || 'Device'; commit(); },
  devDesc: el => { P.dev(A.p, el.dataset.arg).desc = el.value; commit(); },
  devSpace: el => { P.dev(A.p, el.dataset.arg).space = el.value || null; commit(); },
  psuLine: el => { P.dev(A.p, el.dataset.arg).line = el.value; commit(); },
  devIA: el => {
    const d = P.dev(A.p, el.dataset.arg), v = el.value.trim();
    if (!v) { d.ia = null; d.line = null; return commit(); }
    const ia = ADDR.parseIA(v);
    if (!ia) { err(`"${E(v)}" is not a valid individual address. Format Area.Line.Device – area 0–15, line 0–15, device 0–255.`); return render(); }
    if (!A.p.lines.some(l => `${l.a}.${l.l}` === ia.line)) { err(`Line ${ia.line} does not exist in the topology. Create it first (Edit → Add Line).`); return render(); }
    if (isCouplerDev(d) && ia.d !== 0) { err('Couplers always get device number 0: line coupler x.y.0 (e.g. 1.2.0), area coupler / IP router x.0.0 (e.g. 3.0.0).'); return render(); }
    if (!isCouplerDev(d) && ia.d === 0) { err('Device number 0 is reserved for couplers. Use 1–255.'); return render(); }
    const other = A.p.devices.find(x => x !== d && x.ia === ia.str);
    if (other) { err(`Address ${ia.str} is already used by "${other.name}". Individual addresses must be unique.`); return render(); }
    d.ia = ia.str; d.line = ia.line; msg(`"${d.name}" → ${ia.str}`, 'ok'); commit();
  },
  spName: el => { P.space(A.p, el.dataset.arg).name = el.value || 'Unnamed'; commit(); },
  lineName: el => { const l = A.p.lines.find(x => `${x.a}.${x.l}` === el.dataset.arg); l.name = el.value; commit(); },
  areaName: el => { A.p.areas.find(x => x.a == el.dataset.arg).name = el.value; commit(); },
  mainName: el => { A.p.mains.find(x => x.num == el.dataset.arg).name = el.value; commit(); },
  middleName: el => { const [m, mi] = el.dataset.arg.split('/').map(Number); A.p.middles.find(x => x.main === m && x.num === mi).name = el.value; commit(); },
  gaName: el => { P.ga(A.p, el.dataset.arg).name = el.value; commit(); },
  gaDesc: el => { P.ga(A.p, el.dataset.arg).desc = el.value; commit(); },
  gaDpt: el => {
    const g = P.ga(A.p, el.dataset.arg), nd = el.value || null;
    if (nd) { const bad = P.associations(A.p, g).filter(a => DPT[a.obj.dpt].len !== DPT[nd].len); if (bad.length) { err(`Cannot change to ${nd} (${DPT[nd].len}): ${bad.length} linked object(s) have a different length.`); return render(); } }
    g.dpt = nd; commit();
  },
  gaAddr: el => {
    const g = P.ga(A.p, el.dataset.arg), a = ADDR.parseGA(el.value);
    if (!a) { err('Invalid group address. Main 0–31 / Middle 0–7 / Sub 0–255.'); return render(); }
    if (!a.main && !a.middle && !a.sub) { err('0/0/0 is reserved.'); return render(); }
    const o = P.gaByAddr(A.p, ADDR.ga(a)); if (o && o !== g) { err(`${ADDR.ga(a)} already exists.`); return render(); }
    Object.assign(g, a);
    if (!A.p.mains.some(m => m.num === a.main)) A.p.mains.push({ num: a.main, name: `Main group ${a.main}` });
    if (!A.p.middles.some(m => m.main === a.main && m.num === a.middle)) A.p.middles.push({ main: a.main, num: a.middle, name: `Middle group ${a.main}/${a.middle}` });
    commit();
  },
  simMeas: el => { const [id, key] = split(el.dataset.arg), d = P.dev(A.p, id); simRun(s => s.measure(d, key, +el.value)); evaluate(); render(); },
  simTemp: el => { const d = P.dev(A.p, el.dataset.arg); simRun(s => { s.state(d).temp = +el.value; s.rtcUpdate(d); }); evaluate(); render(); },
};

/* ------------------------------- Events ---------------------------------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  if (el.tagName === 'A') e.preventDefault();
  const f = ACT[el.dataset.act];
  if (f) { try { f(el.dataset.arg, el, e); } catch (x) { console.error(x); toast('Internal error: ' + x.message, 'err'); } }
});
/* wires: clicking somewhere else deselects; Delete / Backspace removes the selected wire (double-click: see wireSel) */
document.addEventListener('click', e => {
  if (!e.target.closest) return;
  if (e.target.closest('[data-act="wireSel"]')) return;
  A.wireClick = null;   // a click elsewhere: the next click on a wire is not a double-click
  if (!A.selWire || e.target.closest('.wirepop, [data-act="delWire"]')) return;
  A.selWire = null; drawWires(); refreshTerms();
}, true);
document.addEventListener('keydown', e => {   // Ctrl+Z: bring back the last removed wire
  if ((e.ctrlKey || e.metaKey) && (e.key === 'z' || e.key === 'Z') && A.lastDel && !/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) { e.preventDefault(); ACT.undoWire(); }
});
document.addEventListener('keydown', e => {
  if (!A.selWire || /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) return;
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); e.stopImmediatePropagation(); ACT.delWire(A.selWire); }   // not also the selected device
  else if (e.key === 'Escape') { A.selWire = null; drawWires(); refreshTerms(); }
});
document.addEventListener('change', e => { const el = e.target.closest('[data-chg]'); if (el && el.dataset.chg !== 'catSearch' && el.dataset.chg !== 'pcSearch' && CHG[el.dataset.chg]) CHG[el.dataset.chg](el); });
document.addEventListener('input', e => { const el = e.target.closest('[data-chg="catSearch"]'); if (el) CHG.catSearch(el); });
document.addEventListener('input', e => { const el = e.target.closest('[data-chg="pcSearch"]'); if (el && CHG.pcSearch) CHG.pcSearch(el); });
document.addEventListener('input', e => { if (e.target.closest('.dlg [data-sp]')) ACT.spPreview(); });
document.addEventListener('keydown', e => {
  const el = e.target.closest && e.target.closest('[data-spl-name]');
  if (!el || e.key !== 'Enter') return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (e.ctrlKey || e.metaKey) { ACT.doAddSpace(A.spKind); return; }
  const key = el.dataset.splName;
  ACT.splAdd(A.spl.kind === 'floor' && !key.includes('.') ? key + '.+' : key);
}, true);
document.addEventListener('change', e => { if (e.target.closest('.dlg [data-sp]')) ACT.spPreview(); });
document.addEventListener('keydown', e => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  if (e.key === 'Escape') { if (A.modal && A.modal.locked) return; if (A.modal) { A.modal = null; render(); } else if (A.pend) { A.pend = null; render(); } else if (A.waitProg) ACT.cancelWait(); }
  if (e.key === 'Delete' && !typing && A.screen === 'work' && !A.modal) ACT.deleteSel();
  if (e.key === 'Enter' && A.modal && !e.shiftKey && document.activeElement.tagName !== 'TEXTAREA') { const b = document.querySelector('.dlg .df .btn.pri'); if (b) { e.preventDefault(); b.click(); } }
});
let dragSrc = null;
document.addEventListener('dragstart', e => { const el = e.target.closest('[data-drag]'); if (!el) return; dragSrc = el.dataset.drag; e.dataTransfer.setData('text/plain', dragSrc); e.dataTransfer.effectAllowed = 'copyMove'; });
document.addEventListener('dragover', e => { const t = e.target.closest('[data-drop]'); if (!t || !dragSrc) return; const ok = (dragSrc.startsWith('co:') && t.dataset.drop.startsWith('ga:')) || (!dragSrc.startsWith('co:') && !t.dataset.drop.startsWith('ga:')); if (!ok) return; e.preventDefault(); document.querySelectorAll('.drop').forEach(x => x !== t && x.classList.remove('drop')); t.classList.add('drop'); });
document.addEventListener('dragleave', e => { const t = e.target.closest('[data-drop]'); if (t) t.classList.remove('drop'); });
document.addEventListener('dragend', () => { dragSrc = null; document.querySelectorAll('.drop').forEach(x => x.classList.remove('drop')); });
document.addEventListener('drop', e => {
  const t = e.target.closest('[data-drop]'); if (!t || !dragSrc) return; e.preventDefault();
  const src = dragSrc; dragSrc = null; doDrop(src, t);
});
/* shared by mouse drag & drop and the touch drag on phones / tablets */
function dropAllowed(src, t) { const d = t.dataset.drop; return (src.startsWith('co:') && d.startsWith('ga:')) || (!src.startsWith('co:') && !d.startsWith('ga:')); }
function doDrop(src, t) {
  if (!dropAllowed(src, t)) return;
  const [tt, tid] = t.dataset.drop.split(/:(.*)/s), p = A.p;
  if (src.startsWith('co:') && tt === 'ga') { const [, id, key] = src.split(':'); const d = P.dev(p, id), g = P.ga(p, tid); if (d && g) linkCO(d, key, g); return commit(); }
  if (src.startsWith('cat:')) return addDeviceFromCatalog(src.slice(4), t.dataset.drop);
  if (src.startsWith('dev:')) {
    const d = P.dev(p, src.slice(4)); if (!d) return;
    if (tt === 'any') return;
    if (tt === 'space') { const sp = P.space(p, tid); if (!sp) return; if (d.space === tid) return; if (sp.type === 'building' || sp.type === 'floor') return toast('Place devices in a room or distribution board.', 'warn'); d.space = tid; msg(`"${d.name}" moved to ${sp.name}.`); return commit(); }
    if (tt === 'line') {
      if (CAT[d.cat].psu) { d.line = tid; return commit(); }
      if (!CAT[d.cat].bus) return toast('Only bus devices belong to the topology.', 'warn');
      const keep = d.ia && ADDR.parseIA(d.ia).d;
      let n = isCouplerDev(d) ? 0 : (keep && !p.devices.some(x => x !== d && x.ia === `${tid}.${keep}`) ? keep : P.nextFreeDevNum(p, tid));
      if (isCouplerDev(d) && p.devices.some(x => x !== d && x.ia === `${tid}.0`)) return err(`Line ${tid} already has a coupler (${tid}.0).`);
      d.line = tid; d.ia = `${tid}.${n}`; msg(`"${d.name}" → ${d.ia}`, 'ok'); return commit();
    }
  }
}
window.addEventListener('resize', () => { if (A.screen === 'work' && A.view === 'cabinet') drawWires(); });

/* -------------------------------- Timers --------------------------------- */
setInterval(() => {
  if (A.screen !== 'work' || !A.p) return;
  const p = A.p, rt = p.rt; let moved = false, reached = false, stair = false;
  for (const d of p.devices) {
    const st = rt[d.id]; if (!st) continue;
    const app = CAT[d.cat].app;
    if (app === 'blind') for (const ch in st.tgt) {
      const pos = st.pos[ch] || 0, tgt = st.tgt[ch];
      if (pos !== tgt) { st.pos[ch] = pos + Math.sign(tgt - pos) * Math.min(4, Math.abs(tgt - pos)); moved = true; if (st.pos[ch] === tgt) { reached = true; simRun(s => s.sendCO(d, `${ch}.spos`, tgt)); } }
    }
    if (app === 'switch' && st.stair) for (const ch in st.stair) if (st.stair[ch] < Date.now()) { delete st.stair[ch]; stair = true; simRun(s => s.receive(d, `${ch}.sw`, 0)); msg(`Staircase timer of "${d.name}" output ${ch} expired.`); }
  }
  if (Date.now() - (A._meterT || 0) > 2000) {
    A._meterT = Date.now();
    const meters = p.devices.filter(d => CAT[d.cat].app === 'meter');
    if (meters.length) {
      const s0 = new BusSim(p, 'real', rt); let w = 0;
      for (const L of p.devices.filter(d => CAT[d.cat].kind === 'load')) { const ls = s0.loadState(L), lc = CAT[L.cat].load; w += lc === 'lamp' ? (ls.v ? 60 : 0) : lc === 'blind' ? ((ls.tgt != null && Math.abs((ls.tgt || 0) - ls.v) > 0.5) ? 140 : 0) : lc === 'valve' ? (ls.v ? 3 : 0) : ls.v * 0.4; }
      for (const m of meters) { const st = rt[m.id] || {}; const old = (st.co || {}).power || 0; const cyc = +paramVal(m, 'cyc') || 10; if (Math.abs(old - w) >= cyc || (st.co || {}).energy == null) { simRun(s => { const e = ((s.state(m).co.energy) || 1234) + w * 2 / 3600; s.sendCO(m, 'power', w); s.sendCO(m, 'energy', Math.round(e)); }); if (A.view === 'sim' && !document.activeElement.matches('input,select,textarea')) render(); } }
    }
  }
  if (moved && A.view === 'sim') {
    const s = new BusSim(p, 'real', rt);
    document.querySelectorAll('[data-blind]').forEach(el => { const L = P.dev(p, el.dataset.blind); if (!L) return; const v = s.loadState(L).v; el.style.height = v + '%'; const t = document.querySelector(`[data-blindt="${L.id}"]`); if (t) t.textContent = `position ${Math.round(v)} %`; });
  }
  if (reached || stair) { evaluate(); if (!A.modal && !document.activeElement.matches('input,select,textarea')) render(); }
}, 200);

/* -------------------------------- Startup -------------------------------- */
I18N.start();
render();
if (!SAVE.name) setTimeout(() => modal('Welcome to KNX Academy', `<div class="brief"><div class="av" style="background:${CAST.tim.col}">${CAST.tim.av}</div><div class="bt"><div class="who">${CAST.tim.name} · ${CAST.tim.role}</div>Welcome to Voltara Installations! Here you learn to plan, wire, address, program and troubleshoot KNX installations – exactly like in the real engineering tool. What is your name?</div></div><div class="frm"><label>Your name</label><input type="text" id="wName" autofocus placeholder="Name for your certificate"><label>Language</label>${langPicker()}</div>`, [{ label: 'Start my training', act: 'doWelcome', pri: true }]), 100);
ACT.setLang = a => I18N.set(a);
ACT.doWelcome = () => { SAVE.name = val('wName').trim() || 'Trainee'; persist(); A.modal = null; render(); };
/* automatic update check (also catches remotely forced updates) */
setTimeout(() => { if (UPD.configured()) UPD.check(false); }, 1500);
setInterval(() => { if (UPD.configured() && !(A.modal && A.modal.locked)) UPD.check(false); }, 3 * 3600 * 1000);
