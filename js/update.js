/* =====================================================================
   KNX Academy – update checks (manual + automatic) and remote forced updates
   Manifest (update.json) published by the maintainer:
   { "version": "1.3.0", "minVersion": "1.2.0", "force": false,
     "url": "https://…/KNX-Academy-Setup-1.3.0.exe", "sha256": "…",
     "notes": "What is new …", "message": "optional notice shown to every user" }
   force: true            -> every older version must update (no way to skip)
   minVersion             -> versions below it must update
   ===================================================================== */
'use strict';

const UPD = {
  state: { status: 'idle', info: null, error: '', at: 0 },
  configured: () => typeof UPDATE_CONFIG !== 'undefined' && /^https:\/\//i.test(UPDATE_CONFIG.manifestUrl || ''),
  installed: () => /[?&]installed=1/.test(location.search),
  cmp(a, b) {
    const pa = String(a || '0').split(/[.-]/).map(n => parseInt(n, 10) || 0), pb = String(b || '0').split(/[.-]/).map(n => parseInt(n, 10) || 0);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) { const d = (pa[i] || 0) - (pb[i] || 0); if (d) return d > 0 ? 1 : -1; }
    return 0;
  },
  /* decide what a manifest means for this installation */
  evaluate(m) {
    const newer = UPD.cmp(m.version, APP_VERSION) > 0;
    const belowMin = m.minVersion && UPD.cmp(APP_VERSION, m.minVersion) < 0;
    return { available: newer, mandatory: newer && (!!m.force || !!belowMin) };
  },
  async fetchManifest() {
    const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const t = setTimeout(() => ctl && ctl.abort(), 8000);
    try {
      const sep = UPDATE_CONFIG.manifestUrl.includes('?') ? '&' : '?';
      const r = await fetch(UPDATE_CONFIG.manifestUrl + sep + 't=' + Date.now(), { cache: 'no-store', signal: ctl && ctl.signal });
      if (!r.ok) throw new Error('server answered ' + r.status);
      let m = await r.json();
      if (window.KNXAndroid) {   // the Android app uses the "android" part of the manifest (its own version, APK link and rules)
        if (!m || !m.android) throw new Error('no Android version published yet');
        m = Object.assign({}, m, m.android);
      }
      if (!m || typeof m.version !== 'string') throw new Error('update.json has no "version"');
      if (m.url && !/^https:\/\//i.test(m.url) && !(UPD.selfUpdating() && window.KNXAndroid.isTestBuild() && /^http:\/\/(10\.0\.2\.2|127\.0\.0\.1)[:/]/.test(m.url))) throw new Error('the download address must use https');
      return m;
    } finally { clearTimeout(t); }
  },
  /* manual = the user pressed "Check for updates" */
  async check(manual) {
    if (typeof PWA !== 'undefined' && PWA.web) {               // web app: the service worker keeps it up to date
      if (!manual) return;
      try { if (PWA.reg) await PWA.reg.update(); } catch (e) { /* offline */ }
      modal('Check for updates', `<p>This is the <b>web app</b> version ${E(APP_VERSION)}.</p><p>It updates itself automatically whenever a new version is published and you are online – you get a notice and can restart it.</p>`);
      return;
    }
    if (!UPD.configured()) { UPD.state = { status: 'unconfigured', info: null, error: '', at: Date.now() }; if (manual) { UPD.dialog(); } return; }
    UPD.state = { status: 'checking', info: null, error: '', at: Date.now() };
    if (manual) UPD.refresh();
    try {
      const m = await UPD.fetchManifest(), ev = UPD.evaluate(m);
      UPD.state = { status: ev.available ? 'available' : 'current', info: Object.assign({}, m, ev), error: '', at: Date.now() };
      SAVE.lastUpdateCheck = Date.now(); persist();
      if (m.message && m.message !== SAVE.lastUpdateMsg) { SAVE.lastUpdateMsg = m.message; persist(); toast('📢 ' + E(m.message), 'info', 9000); }
      if (UPD.selfUpdating() && ev.available) {   // Android app: downloads and installs the new APK itself
        if (ev.mandatory) UPD.selfUpdate(true, true);
        else if (manual) UPD.dialog();
        else if (SAVE.autoUpdate !== false && SAVE.skipVersion !== m.version) UPD.selfUpdate(false, false);   // download in the background, then offer to install
      }
      else if (ev.mandatory) UPD.forcedDialog();
      else if (manual) UPD.dialog();
      else if (ev.available && !UPD.selfUpdating() && SAVE.autoUpdate !== false && SAVE.skipVersion !== m.version) toast(`↑ KNX Academy ${E(m.version)} is available. <a href="#" data-act="updDialog" style="color:#9fe07a">Show details</a>`, 'ok', 12000);
    } catch (e) {
      UPD.state = { status: 'error', info: null, error: e.name === 'AbortError' ? 'no answer from the update server (timeout)' : (e.message || String(e)), at: Date.now() };
      if (manual) UPD.dialog();
    }
    UPD.refresh();
  },
  refresh() { if (A.screen === 'home' && !A.modal) render(); },
  notesHTML: m => m.notes ? `<div class="card" style="white-space:pre-line;max-height:240px;overflow:auto;margin-top:8px">${E(m.notes)}</div>` : '',
  dialog() {
    const s = UPD.state, m = s.info;
    let body, btns = [{ label: 'Close', act: 'closeModal' }];
    if (s.status === 'unconfigured') body = '<p>No update server is configured for this copy of KNX Academy.</p><p style="color:var(--tx3);font-size:12px">The maintainer sets the address of <code>update.json</code> in <code>app/update-config.js</code>.</p>';
    else if (s.status === 'error') { body = `<p>The update check failed: <b>${E(s.error)}</b></p><p>Check your internet connection and try again.</p>`; btns.push({ label: 'Try again', act: 'updCheck', pri: true }); }
    else if (s.status === 'checking') body = '<p>Checking for updates…</p>';
    else if (s.status === 'current') body = `<p>✓ You are using the latest version (<b>${E(APP_VERSION)}</b>).</p>`;
    else {
      body = `<p>A new version is available: <b>${E(m.version)}</b> (you have ${E(APP_VERSION)}).</p>${UPD.notesHTML(m)}<p style="font-size:12px;color:var(--tx3)">Your progress and projects are kept.</p>`;
      btns = [{ label: 'Skip this version', act: 'updSkip' }, { label: 'Later', act: 'closeModal' }, { label: UPD.installed() ? '↑ Install now' : '↓ Download', act: 'updInstall', pri: true }];
      if (window.KNXAndroid) btns[2].label = UPD.selfUpdating() ? '↑ Install update' : '↓ Download update';
    }
    modal('Check for updates', body, btns);
  },
  forcedDialog() {
    const m = UPD.state.info;
    modal('Update required', `<p><b>KNX Academy ${E(m.version)}</b> must be installed before you can continue${m.minVersion && UPD.cmp(APP_VERSION, m.minVersion) < 0 ? ` – version ${E(APP_VERSION)} is no longer supported` : ''}.</p>${UPD.notesHTML(m)}<p style="font-size:12px;color:var(--tx3)">Your progress and projects are kept.</p>`, [{ label: UPD.installed() ? '↑ Install update now' : '↓ Download update', act: 'updInstall', pri: true }], { locked: true });
  },
  install() {
    const m = UPD.state.info; if (!m) return;
    if (UPD.selfUpdating()) return UPD.selfUpdate(true, !!(m.mandatory));
    if (window.KNXAndroid && window.KNXAndroid.openUrl) {
      if (m.url) window.KNXAndroid.openUrl(m.url);
      modal('Download update', `<p>Version <b>${E(m.version)}</b> is downloading in your browser.</p><ol style="line-height:1.7;margin-left:18px;padding:0"><li>Open the downloaded <b>KNX-Academy-${E(m.version)}.apk</b> (notification or Downloads).</li><li>Tap <b>Install</b> – Android may ask once to allow installing from your browser.</li></ol><p style="font-size:12px;color:var(--tx3)">The new version replaces this one and keeps your progress.</p>`, A.modal && A.modal.locked ? [{ label: 'Download again', act: 'updInstall', pri: true }] : [{ label: 'Close', act: 'closeModal', pri: true }], { locked: !!(A.modal && A.modal.locked) });
      return;
    }
    if (UPD.installed()) {
      // the installer registered the knxacademy: protocol – it starts the Windows updater (download, verify, install, restart)
      location.href = 'knxacademy:update';
      modal('Installing update', `<p>The KNX Academy updater is starting…</p><p>If your browser asks whether it may open <b>KNX Academy</b>, click <b>Open</b>. The app closes and restarts automatically when the update is installed.</p>`, A.modal && A.modal.locked ? [] : [{ label: 'Close', act: 'closeModal' }], { locked: !!(A.modal && A.modal.locked) });
    } else {
      if (m.url) window.open(m.url, '_blank');
      modal('Download update', `<p>The download of version <b>${E(m.version)}</b> was started in your browser${m.url ? '' : ' (no download address in update.json)'}.</p><p>Run the downloaded setup – it replaces this version and keeps your progress.</p>${m.url ? `<p style="font-size:12px;word-break:break-all"><a href="${E(m.url)}" target="_blank">${E(m.url)}</a></p>` : ''}`, A.modal && A.modal.locked ? [] : [{ label: 'Close', act: 'closeModal' }], { locked: !!(A.modal && A.modal.locked) });
    }
  },
  /* ---------------- Android app: self-update (download, check, install with Android's package installer) ---------------- */
  selfUpdating: () => !!(window.KNXAndroid && window.KNXAndroid.updateStart),
  dl: { state: '', pct: 0, msg: '', show: false, mandatory: false },
  selfUpdate(show, mandatory) {
    const m = UPD.state.info; if (!m || !m.url) return;
    UPD.dl.show = show || UPD.dl.show; UPD.dl.mandatory = mandatory;
    if (UPD.dl.state === 'ready' && UPD.dl.version === m.version) { UPD.dl.show = true; UPD.selfDialog(); window.KNXAndroid.updateInstall(); return; }
    if (/^(downloading|verifying|installing|confirm)$/.test(UPD.dl.state)) { if (show) UPD.selfDialog(); return; }
    UPD.dl = Object.assign(UPD.dl, { state: 'downloading', pct: 0, msg: '', version: m.version });
    if (UPD.dl.show) UPD.selfDialog();
    window.KNXAndroid.updateStart(m.url, m.sha256 || '', !!show);
  },
  selfDialog() {
    const d = UPD.dl, m = UPD.state.info || {}, v = E(m.version || d.version || ''), locked = !!d.mandatory;
    const bar = p => `<div class="tbar" style="height:10px;margin:10px 0"><i style="width:${p}%"></i></div>`;
    const again = [{ label: 'Try again', act: 'updInstall', pri: true }];
    const close = locked ? [] : [{ label: 'Later', act: 'closeModal' }];
    let body, btns = close;
    switch (d.state) {
      case 'downloading': body = `<p>Downloading KNX Academy <b>${v}</b> … ${d.pct} %</p>${bar(d.pct)}`; break;
      case 'verifying': body = `<p>Checking the download …</p>${bar(100)}`; break;
      case 'ready': body = `<p>KNX Academy <b>${v}</b> is downloaded and ready to install.</p>${UPD.notesHTML(m)}`; btns = [...close, { label: '↑ Install now', act: 'updInstall', pri: true }]; break;
      case 'permission': body = `<p><b>One time only:</b> Android asks whether KNX Academy may install its own updates.</p><ol style="line-height:1.7;margin-left:18px;padding:0"><li>Switch on <b>Allow from this source</b>.</li><li>Go back – the update continues by itself.</li></ol>`; btns = []; break;
      case 'permission-denied': body = '<p>The update needs the permission <b>Allow from this source</b> for KNX Academy (Android settings). Nothing was changed.</p>'; btns = [...close, ...again]; break;
      case 'installing': case 'confirm': body = `<p>Installing version <b>${v}</b> …</p><p>If Android asks <i>“Do you want to install an update to this app?”</i>, tap <b>Install</b> / <b>Update</b>. KNX Academy restarts by itself; your progress is kept.</p>`; btns = []; break;
      case 'installed': body = '<p>✓ Installed – KNX Academy restarts …</p>'; btns = []; break;
      case 'cancelled': body = '<p>The update was not installed (cancelled in the Android dialog).</p>'; btns = [...close, { label: '↑ Install now', act: 'updInstall', pri: true }]; break;
      case 'error': body = `<p>The update did not work: <b>${E(d.msg)}</b></p><p>Check the internet connection and try again.</p>`; btns = [...close, ...again]; break;
      default: return;
    }
    modal(locked ? 'Update required' : 'Update KNX Academy', body, btns, { locked: locked || !btns.length });
  },
  statusText() {
    if (typeof PWA !== 'undefined' && PWA.web) return 'Web app – updates install automatically when you are online.';
    const s = UPD.state;
    if (!UPD.configured()) return 'Updates are not configured for this copy.';
    if (UPD.selfUpdating() && UPD.dl.state === 'downloading') return `↓ Downloading version ${E(UPD.dl.version || '')} … ${UPD.dl.pct} %`;
    if (UPD.selfUpdating() && UPD.dl.state === 'ready') return `↑ Version ${E(UPD.dl.version || '')} is downloaded – <a href="#" data-act="updInstall">install now</a>`;
    return { idle: 'Not checked yet.', checking: 'Checking…', current: '✓ Up to date.', available: `↑ Version ${s.info && E(s.info.version)} is available.`, error: '✗ ' + E(s.error) }[s.status] + (SAVE.lastUpdateCheck ? ` <span style="color:var(--tx3)">Last check: ${new Date(SAVE.lastUpdateCheck).toLocaleString()}</span>` : '');
  },
};

/* called by the Android app while it downloads / installs an update */
window.KNXUpdateState = (state, pct, msg) => {
  const d = UPD.dl, was = d.state;
  if (state === 'busy') return;
  Object.assign(d, { state, pct, msg: msg || '' });
  if (state === 'ready' && msg) d.readyName = msg;
  if (d.show || d.mandatory || /^(permission|permission-denied|confirm|installing|installed|cancelled)$/.test(state)) { d.show = true; if (A.screen === 'fp' && FP.state && FP.state()) { /* 3D: dialog over the view */ } UPD.selfDialog(); return; }
  /* background download finished: offer to install */
  if (state === 'ready' && was !== 'ready') toast(`↑ KNX Academy ${E(d.version || '')} is ready to install. <a href="#" data-act="updInstall" style="color:#9fe07a">Install now</a>`, 'ok', 15000);
  if (A.screen === 'home' && A.homeTab === 'settings' && !A.modal) render();
};
