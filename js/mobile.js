/* =====================================================================
   KNX Academy – phones and tablets (Android & iPhone/iPad)
   - compact layout below 820 px width, Properties / Catalog / Mission in a bottom sheet
   - touch drag & drop (press and hold, then drag)
   - installable web app (PWA) with offline support when served over https
   ===================================================================== */
'use strict';

const MOB = {
  query: window.matchMedia('(max-width: 820px), (max-height: 520px) and (orientation: landscape) and (hover: none)'),   // phones, also in landscape
  coarse: window.matchMedia('(pointer: coarse)'),
  noHover: window.matchMedia('(hover: none)'),
  update() {
    const was = A.mobile;
    A.mobile = MOB.query.matches;
    /* some devices / older WebViews report a "fine" pointer although the screen is the only input */
    A.touch = MOB.coarse.matches || (navigator.maxTouchPoints > 0 && (!!window.KNXAndroid || MOB.noHover.matches));
    document.documentElement.classList.toggle('is-mobile', A.mobile);
    document.documentElement.classList.toggle('is-touch', A.touch);
    if (A.mobile && !was) A.bottomOpen = false;
    return was !== A.mobile;
  },
};
MOB.update();
const onMobChange = () => { if (MOB.update() && A.screen === 'work') render(); };
(MOB.query.addEventListener ? MOB.query.addEventListener('change', onMobChange) : MOB.query.addListener(onMobChange));

/* phone layout: one panel, dock as a bottom sheet with a floating button */
(() => {
  const panes = LAY.panesHTML, main = LAY.mainHTML;
  LAY.panesHTML = function () {
    if (!A.mobile) return panes.call(LAY);
    const act = A.ap;
    LAY.load(act);
    return `<div class="panes" id="panes" style='grid-template:"p0" minmax(0,1fr) / minmax(0,1fr)'>${LAY.paneHTML(act)}</div>`;
  };
  LAY.mainHTML = function (center) {
    if (!A.mobile) return main.call(LAY, center);
    const saved = A.lay.dock; A.lay.dock = 'tabs';
    const dock = LAY.dockHTML(); A.lay.dock = saved;
    const label = A.level ? `📋 Mission ${A.objDone.filter(Boolean).length}/${A.lvData.O.length}` : A.rightTab === 'catalog' ? '＋ Catalog' : '☰ Properties';
    return `<div class="main" style="grid-template-columns:minmax(0,1fr)">${center}</div><button class="m-fab" data-act="mSheet">${label}</button><div class="m-sheet ${A.sheet ? 'open' : ''}"><div class="m-grip" data-act="mSheet"><span></span>${A.sheet ? 'Close' : ''}</div>${dock}</div>`;
  };
})();

Object.assign(ACT, {
  mSheet: () => { A.sheet = !A.sheet; render(); },
});
/* tapping an element opens the properties in the sheet on phones */
(() => {
  const sel = ACT.sel;
  ACT.sel = (a, el, e) => { sel(a, el, e); if (A.mobile && el && el.closest('.content') && !el.closest('[data-act="tog"]')) { /* keep the list visible */ } };
  const rt = ACT.rightTab;
  ACT.rightTab = a => { if (A.mobile) A.sheet = true; rt(a); };
})();

/* ------------------------------ touch drag & drop ------------------------------ */
(() => {
  let td = null;
  const ghost = () => { let g = document.getElementById('dragGhost'); if (!g) { g = document.createElement('div'); g.id = 'dragGhost'; document.body.appendChild(g); } return g; };
  const targetAt = (x, y) => { const el = document.elementFromPoint(x, y); return el && el.closest('[data-drop]'); };
  const clear = () => { document.querySelectorAll('.drop').forEach(x => x.classList.remove('drop')); const g = document.getElementById('dragGhost'); if (g) g.style.display = 'none'; };
  /* no browser (mouse) drag while a finger is down: Android starts one on a long press – on whatever element is under
     the finger by then – and that cancels the touch drag. The next render brings mouse dragging back. */
  document.addEventListener('touchstart', () => { document.querySelectorAll('[draggable="true"]').forEach(x => x.setAttribute('draggable', 'false')); }, { capture: true, passive: true });
  document.addEventListener('touchstart', e => {
    if (e.touches.length !== 1 || A.screen !== 'work') return;
    const el = e.target.closest('[data-drag]'); if (!el) return;
    const t = e.touches[0];
    td = { src: el.dataset.drag, label: (el.querySelector('.tl, .cn div, td:nth-child(3)') || el).textContent.trim().slice(0, 40), x: t.clientX, y: t.clientY, active: false };
    td.handle = !!e.target.closest('.dgh');   // drag handle: starts at once (no long press)
    td.go = () => {
      if (!td || td.active) return;
      td.active = true;
      if (navigator.vibrate) try { navigator.vibrate(15); } catch (x) { /* not allowed */ }
      /* hide the sheet without moving it: sliding the layer away under the finger can make the browser cancel the touch */
      if (A.mobile && A.sheet && td.src.startsWith('cat:')) { A.sheet = false; td.hidSheet = true; const sh = document.querySelector('.m-sheet'); if (sh) sh.classList.add('drag-hide'); }
      const g = ghost(); g.textContent = '⇢ ' + td.label; g.style.display = 'block'; g.style.left = td.x + 'px'; g.style.top = td.y + 'px';
    };
    if (td.handle) td.go(); else td.timer = setTimeout(td.go, 320);
  }, { passive: true });
  document.addEventListener('touchmove', e => {
    if (!td) return;
    const t = e.touches[0];
    if (!td.active && td.handle) td.go();
    if (!td.active) { if (Math.hypot(t.clientX - td.x, t.clientY - td.y) > 10) { clearTimeout(td.timer); td = null; } return; }
    e.preventDefault();
    const g = ghost(); g.style.left = t.clientX + 'px'; g.style.top = t.clientY + 'px';
    td.x = t.clientX; td.y = t.clientY;
    const tgt = targetAt(t.clientX, t.clientY);
    document.querySelectorAll('.drop').forEach(x => x !== tgt && x.classList.remove('drop'));
    if (tgt && dropAllowed(td.src, tgt)) tgt.classList.add('drop');
  }, { passive: false });
  const end = e => {
    if (!td) return;
    clearTimeout(td.timer);
    const d = td; td = null;
    if (!d.active) return;
    e.preventDefault();
    clear();
    const tgt = targetAt(d.x, d.y);
    if (tgt && dropAllowed(d.src, tgt)) doDrop(d.src, tgt);
    else toast('Drop it onto a room, a line or the device list.', 'warn');
    if (d.hidSheet && document.querySelector('.m-sheet.drag-hide')) render();   // close the hidden sheet for real
  };
  document.addEventListener('touchend', end, { passive: false });
  /* if the system cancels a drag that was already picked up, keep the item: the next tap on a room / line / list places it */
  let pending = null;
  document.addEventListener('touchcancel', () => {
    const d = td; if (td) clearTimeout(td.timer); td = null; clear();
    if (d && d.hidSheet) render();
    if (d && d.active) { pending = { src: d.src, until: Date.now() + 15000 }; toast('⇢ ' + E(d.label) + ': tap where to place it.', 'ok', 6000); }
  });
  document.addEventListener('click', e => {
    if (!pending) return;
    const p = pending; pending = null;
    if (Date.now() > p.until) return;
    const tgt = e.target.closest && e.target.closest('[data-drop]');
    if (tgt && dropAllowed(p.src, tgt)) { e.preventDefault(); e.stopPropagation(); doDrop(p.src, tgt); }
  }, true);
  /* a long press on a phone opens the context menu, which cancels the touch drag */
  document.addEventListener('contextmenu', e => { if (td || (A.touch && e.target.closest && e.target.closest('[data-drag]'))) e.preventDefault(); });
})();

/* ------------------------------ installable web app ------------------------------ */
const PWA = {
  framed: (() => { try { return window.self !== window.top; } catch (e) { return true; } })(),
  web: /^https?:$/.test(location.protocol),
  standalone: () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
  ios: /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
  deferred: null,
  reg: null,
  async install() {
    if (PWA.deferred) { PWA.deferred.prompt(); const r = await PWA.deferred.userChoice.catch(() => null); PWA.deferred = null; if (r && r.outcome === 'accepted') toast('✓ KNX Academy was added to your home screen.', 'ok'); render(); return; }
    modal('Install KNX Academy', PWA.ios
      ? '<ol style="line-height:1.8"><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button <span style="font-size:18px">⎋</span> (square with an arrow).</li><li>Choose <b>Add to Home Screen</b> and tap <b>Add</b>.</li></ol><p>KNX Academy then opens full-screen from its own icon and works offline.</p>'
      : '<ol style="line-height:1.8"><li>Open the browser menu <b>⋮</b> (Chrome, Edge, Samsung Internet).</li><li>Choose <b>Install app</b> or <b>Add to Home screen</b>.</li></ol><p>KNX Academy then opens full-screen from its own icon and works offline.</p>');
  },
};
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); PWA.deferred = e; if (A.screen === 'home') render(); });
window.addEventListener('appinstalled', () => { PWA.deferred = null; });
if (PWA.web && !PWA.framed && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(reg => {
    PWA.reg = reg;
    reg.addEventListener('updatefound', () => {
      const nw = reg.installing;
      if (nw) nw.addEventListener('statechange', () => { if (nw.state === 'installed' && navigator.serviceWorker.controller) toast('↑ A new version of KNX Academy is ready. <a href="#" data-act="pwaReload" style="color:#9fe07a">Restart now</a>', 'ok', 20000); });
    });
  }).catch(() => { /* not available (e.g. private mode) – the app still works online */ });
}
Object.assign(ACT, {
  pwaInstall: () => PWA.install(),
  pwaReload: () => { const w = PWA.reg && PWA.reg.waiting; if (w) { navigator.serviceWorker.addEventListener('controllerchange', () => location.reload()); w.postMessage('skipWaiting'); } else location.reload(); },
});

/* Android app: the system back button closes dialogs / panels, then goes back to the start screen */
window.KNXBack = () => {
  try {
    if (A.modal) { if (!A.modal.locked) { A.modal = null; render(); } else if (A.modal.buttons.some(b => b.act === 'syncStop')) ACT.syncStop(); return true; }
    if (A.screen === 'fp') {
      const F = FP.state && FP.state();
      if (F && F.over) { ACT.fpOver(''); return true; }
      if (A.level) ACT.goHome(); else ACT.fpToEts();
      return true;
    }
    if (A.mobile && A.sheet) { A.sheet = false; render(); return true; }
    if (A.screen === 'work' || A.screen === 'quiz') { ACT.goHome(); return true; }
    if (A.screen === 'home' && A.homeTab !== 'story') { A.homeTab = 'story'; render(); return true; }
  } catch (e) { /* fall through: let Android close the app */ }
  return false;
};

/* Android app: portrait / landscape / auto (the choice is stored by the app and applied before the page loads) */
const ORIENT = {
  can: () => !!(window.KNXAndroid && window.KNXAndroid.setOrientation),
  get: () => { try { return window.KNXAndroid.getOrientation(); } catch (e) { return 'landscape'; } },
  set(mode) { if (!ORIENT.can()) return; window.KNXAndroid.setOrientation(mode); SAVE.orient = mode; persist(); },
  /* quick switch: from what the screen shows now to the other one */
  toggle() { ORIENT.set(innerWidth > innerHeight ? 'portrait' : 'landscape'); setTimeout(render, 600); },
  btn: cls => ORIENT.can() ? `<button class="${cls} orient-btn" data-act="orientToggle" title="Switch portrait / landscape">⟳</button>` : '',
};
Object.assign(ACT, {
  orientSet: a => { ORIENT.set(a); setTimeout(render, 600); },
  orientToggle: () => ORIENT.toggle(),
});
