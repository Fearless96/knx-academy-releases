/* =====================================================================
   KNX Academy – progress sync between the PC app and the Android app
   - Wi-Fi: the Android app hosts (address + 6-digit code), the PC app connects; both end up with the
     combined progress (best stars per level, all free-practice projects)
   - sync file: "Save sync file" on one device, "Open sync file" on the other merges it (never loses progress)
   ===================================================================== */
'use strict';

const SYNC = {
  PORT: 8765,
  /* settings that belong to one device (and the teacher unlock) are never transferred */
  LOCAL_ONLY: ['layout', 'autoUpdate', 'skipVersion', 'lastUpdateCheck', 'lastUpdateMsg', 'spMode', 'recentQ', 'unlockAll', 'unlockHash', 'syncAddr', 'lastSync', 'orient', 'theme'],
  platform: () => window.KNXAndroid ? 'Android app' : /^https?:$/.test(location.protocol) ? 'web app' : 'PC',
  pack() {
    const save = {};
    for (const k in SAVE) if (!SYNC.LOCAL_ONLY.includes(k)) save[k] = SAVE[k];
    return { app: 'knx-academy', kind: 'progress', v: 1, version: APP_VERSION, from: SYNC.platform(), at: Date.now(), save, projects: store.get(PROJ_KEY, {}) };
  },
  /* accepts a sync package or an old plain progress file */
  unpack(d) {
    if (d && d.app === 'knx-academy' && d.save) return { save: d.save, projects: d.projects || {}, from: d.from || 'other device' };
    if (d && d.levels) return { save: d, projects: {}, from: 'progress file' };
    throw new Error('this is not a KNX Academy progress file');
  },
  summary() {
    const pr = store.get(PROJ_KEY, {});
    return { levels: levelsDone(), stars: totalStars(), inst: Object.keys(SAVE.inst || {}).length, theory: Object.keys(SAVE.theory || {}).length, projects: Object.keys(pr).length };
  },
  best(a, b) { const o = Object.assign({}, a || {}); for (const k in b || {}) o[k] = Math.max(+o[k] || 0, +b[k] || 0); return o; },
  /* merge another device's progress into this one; returns { before, after, from } */
  merge(d) {
    const u = SYNC.unpack(d), before = SYNC.summary();
    const r = migrateSave(JSON.parse(JSON.stringify(Object.assign({ levels: {}, intro: {} }, u.save))));
    for (const k of SYNC.LOCAL_ONLY) delete r[k];
    SAVE.levels = SYNC.best(SAVE.levels, r.levels);
    SAVE.inst = SYNC.best(SAVE.inst, r.inst);
    SAVE.customCat = Object.assign({}, r.customCat || {}, SAVE.customCat || {});   // own catalogue products (before the projects that use them)
    if (typeof PCAT !== 'undefined') PCAT.register();
    SAVE.theory = SYNC.best(SAVE.theory, r.theory);
    const ts = Object.assign({}, SAVE.theoryStats || {});
    for (const tp in r.theoryStats || {}) { const a = ts[tp] || { a: 0, ok: 0 }, b = r.theoryStats[tp]; ts[tp] = b.a > a.a ? { a: b.a, ok: b.ok } : a; }   // keep the longer history per topic
    SAVE.theoryStats = ts;
    SAVE.intro = Object.assign({}, r.intro || {}, SAVE.intro || {});
    SAVE.workspaces = Object.assign({}, r.workspaces || {}, SAVE.workspaces || {});
    if (!SAVE.name && r.name) SAVE.name = r.name;
    for (const k in r) if (SAVE[k] === undefined) SAVE[k] = r[k];
    const pr = store.get(PROJ_KEY, {});
    for (const id in u.projects) { const x = u.projects[id]; if (x && x.data && (!pr[id] || (x.updated || 0) > (pr[id].updated || 0))) pr[id] = x; }
    store.set(PROJ_KEY, pr);
    SAVE.lastSync = { at: Date.now(), with: u.from };
    persist();
    return { before, after: SYNC.summary(), from: u.from };
  },
  report(res) {
    const a = res.after, b = res.before, gain = (x, y) => x > y ? ` <span class="badge ok">+${x - y}</span>` : '';
    return `<table class="grid" style="margin:8px 0"><tr><td>Story levels completed</td><td><b>${a.levels}</b>${gain(a.levels, b.levels)}</td></tr><tr><td>Stars</td><td><b>${a.stars}</b>${gain(a.stars, b.stars)}</td></tr><tr><td>Installer levels</td><td><b>${a.inst}</b>${gain(a.inst, b.inst)}</td></tr><tr><td>Theory tests</td><td><b>${a.theory}</b>${gain(a.theory, b.theory)}</td></tr><tr><td>Free-practice projects</td><td><b>${a.projects}</b>${gain(a.projects, b.projects)}</td></tr></table>`;
  },
  fail(msg) {
    modal('Sync did not work', `<p>${msg}</p><ul style="line-height:1.7"><li>Phone and PC must be on the <b>same Wi-Fi</b> (guest networks often block devices from seeing each other).</li><li>Keep the phone screen on with the sync window open.</li><li>Type the address and code exactly as the phone shows them.</li></ul><p>No shared Wi-Fi? Use <b>Save sync file</b> / <b>Open sync file</b> instead.</p>`,
      [{ label: 'Close', act: 'closeModal' }, { label: 'Try again', act: 'syncOpen', pri: true }]);
  },
};

/* ---------------------------------- dialogs ---------------------------------- */
const syncFileHTML = () => `<div class="card" style="margin:10px 0 0;background:#f6f8fa"><b>No shared Wi-Fi?</b><p style="margin:4px 0 8px">Save a sync file on one device, send it to the other (USB cable, e-mail, Google Drive …) and open it there. Opening never removes progress – it adds the best of both.</p><button class="btn" data-act="exportSave">💾 Save sync file</button> <label class="btn">📂 Open sync file<input type="file" accept=".json,application/json" style="display:none" data-chg="importSave"></label></div>`;

Object.assign(ACT, {
  syncOpen: () => {
    if (window.KNXAndroid && window.KNXAndroid.syncStart) return ACT.syncHost();
    if (SYNC.platform() === 'web app') return modal('Sync progress', `<p>Wi-Fi sync works between the <b>Windows app</b> and the <b>Android app</b>. In the browser version use a sync file:</p>${syncFileHTML()}`, [{ label: 'Close', act: 'closeModal', pri: true }]);
    modal('Sync with your phone', `<p>Combine the progress of this PC and the KNX Academy <b>Android app</b>: afterwards both have every completed level (best stars) and all free-practice projects.</p>
      <ol style="line-height:1.7;margin:6px 0 10px 18px;padding:0"><li>On the phone: <b>Settings → Sync with PC</b>.</li><li>Type the address and the code the phone shows:</li></ol>
      <div class="frm" style="max-width:420px"><label>Phone address</label><input type="text" id="syAddr" value="${E(SAVE.syncAddr || '')}" placeholder="e.g. 192.168.1.23:${SYNC.PORT}" autofocus><label>Code</label><input type="text" id="syCode" inputmode="numeric" maxlength="7" placeholder="6 digits"></div>${syncFileHTML()}`,
    [{ label: 'Cancel', act: 'closeModal' }, { label: '⇄ Sync now', act: 'syncRun', pri: true }]);
  },
  /* PC: connect to the phone, merge, send the result back */
  syncRun: async () => {
    let addr = val('syAddr').trim().replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
    const code = val('syCode').replace(/\D/g, '');
    if (!/^[\w.-]+(:\d+)?$/.test(addr)) return toast('Type the phone address, e.g. 192.168.1.23:' + SYNC.PORT, 'warn');
    if (code.length !== 6) return toast('The code has 6 digits.', 'warn');
    if (!/:\d+$/.test(addr)) addr += ':' + SYNC.PORT;
    SAVE.syncAddr = addr; persist();
    const url = `http://${addr}/knx-sync?code=${code}`;
    const req = async (opt) => {
      const ac = window.AbortController ? new AbortController() : null, t = setTimeout(() => ac && ac.abort(), 10000);
      try { const r = await fetch(url, Object.assign({ cache: 'no-store', signal: ac && ac.signal }, opt)); if (r.status === 403) throw new Error('code'); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
      finally { clearTimeout(t); }
    };
    modal('Sync with your phone', '<p>⇄ Connecting to the phone …</p>', [], { locked: true });
    let res;
    try {
      res = SYNC.merge(await req({}));
      const back = await req({ method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(SYNC.pack()) });
      if (!back || !back.ok) throw new Error((back && back.error) || 'the phone did not accept the data');
    } catch (e) {
      if (res) render();
      return SYNC.fail(e.message === 'code' ? 'The phone did not accept the <b>code</b>. Check it and try again (the phone shows a new code each time the sync window opens).'
        : res ? 'Progress from the phone was added to this PC, but sending it back failed (' + E(e.message) + '). Try again.'
        : `Could not reach the phone at <b>${E(addr)}</b>.`);
    }
    modal('✓ Synced with your phone', `<p>The PC and the phone now have the same progress:</p>${SYNC.report(res)}`, [{ label: 'OK', act: 'closeModal', pri: true }]);
  },
  /* Android: host the sync and wait for the PC */
  syncHost: () => {
    let r;
    try { r = JSON.parse(window.KNXAndroid.syncStart(JSON.stringify(SYNC.pack()))); } catch (e) { r = { ok: false, error: e.message }; }
    if (!r.ok) return modal('Sync with PC', `<p>Sync could not start: ${E(r.error || 'unknown error')}.</p><p>Is the phone connected to Wi-Fi?</p>${syncFileHTML()}`, [{ label: 'Close', act: 'closeModal', pri: true }]);
    const list = r.addrs || [], big = 'font:700 26px/1.3 monospace;letter-spacing:1px';
    const addrs = list.length ? `<div class="sy-addr" data-port="${r.port}" style="${big}">${E(list[0])}:${r.port}</div>${list.length > 1 ? `<div class="sub">If that does not work: ${list.slice(1).map(a => E(a) + ':' + r.port).join(' · ')}</div>` : ''}` : '<b>no Wi-Fi address found</b>';
    modal('Sync with PC', `<p>On the PC open KNX Academy → <b>Settings → Sync with phone</b> and type:</p>
      <div style="margin:8px 0"><div style="display:inline-block;vertical-align:top;margin:0 36px 8px 0"><div class="sub">Address</div>${addrs}</div><div style="display:inline-block;vertical-align:top"><div class="sub">Code</div><div style="${big};letter-spacing:4px" id="syncCode">${E(r.code)}</div></div></div>
      <p class="sub">⏳ Waiting for the PC … keep this window open. The phone and the PC must be on the same Wi-Fi.</p>${syncFileHTML()}`,
    [{ label: 'Stop', act: 'syncStop', pri: true }], { locked: true });
  },
  syncStop: () => { try { window.KNXAndroid.syncStop(); } catch (e) { /* not running */ } A.modal = null; render(); },
});

/* called by the Android app when the PC sends its (merged) progress */
window.KNXSyncIn = json => {
  try {
    const res = SYNC.merge(JSON.parse(json));
    modal('✓ Synced with your PC', `<p>The phone and the PC now have the same progress:</p>${SYNC.report(res)}`, [{ label: 'OK', act: 'closeModal', pri: true }]);
    setTimeout(() => { try { window.KNXAndroid && window.KNXAndroid.syncStop(); } catch (e) { /* stopped */ } }, 1500);   // the server already stopped; also lets the screen sleep again
    return { ok: true, after: res.after };
  } catch (e) { return { ok: false, error: e.message }; }
};
