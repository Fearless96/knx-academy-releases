/* =====================================================================
   KNX Academy – customizable workplace (like ETS6): up to 3 panels side by
   side or stacked, each with its own view (Buildings, Topology, Group
   Addresses, Catalog, Cabinet, Simulator), a dock with Properties and/or
   Catalog on the left or right, resizable splitters and saved workspaces.
   ===================================================================== */
'use strict';

const LAYOUTS = {
  '1': { n: 1, label: 'Single panel' },
  '2h': { n: 2, label: 'Two panels side by side' },
  '2v': { n: 2, label: 'Two panels stacked' },
  '3h': { n: 3, label: 'Three panels side by side' },
  '3l': { n: 3, label: 'One large + two stacked' },
};
const WS_PRESETS = {
  default: { name: 'Default', mode: '1', views: ['buildings'], dock: 'tabs', side: 'right' },
  bldcat: { name: 'Buildings + Catalog', mode: '2h', views: ['buildings', 'catalog'], dock: 'tabs', side: 'right', sizes: { '2h': [0.62, 0.38] } },
  topocat: { name: 'Topology + Catalog', mode: '2h', views: ['topology', 'catalog'], dock: 'tabs', side: 'right', sizes: { '2h': [0.62, 0.38] } },
  bldtopocat: { name: 'Buildings + Topology + Catalog', mode: '3h', views: ['buildings', 'topology', 'catalog'], dock: 'tabs', side: 'right' },
  linking: { name: 'Linking: Buildings + Group Addresses', mode: '2h', views: ['buildings', 'groups'], dock: 'props', side: 'right' },
  design: { name: 'Design: Buildings | Topology + Group Addresses', mode: '3l', views: ['buildings', 'topology', 'groups'], dock: 'both', side: 'right' },
  commissioning: { name: 'Commissioning: Topology + Simulator', mode: '2h', views: ['topology', 'sim'], dock: 'props', side: 'right' },
};
const DEFAULT_SIZES = { '2h': [0.5, 0.5], '2v': [0.5, 0.5], '3h': [0.34, 0.33, 0.33], '3l': [0.5, 0.5] };
const VIEW_ORDER = ['buildings', 'topology', 'groups', 'catalog', 'cabinet', 'sim'];

Object.assign(ICONS, {
  lay1: '<rect x="3" y="4" width="18" height="16" rx="1.5" fill="#e5f1fb" stroke="#2f6db5"/>',
  lay2h: '<rect x="3" y="4" width="18" height="16" rx="1.5" fill="#e5f1fb" stroke="#2f6db5"/><path d="M12 4v16" stroke="#2f6db5"/>',
  lay2v: '<rect x="3" y="4" width="18" height="16" rx="1.5" fill="#e5f1fb" stroke="#2f6db5"/><path d="M3 12h18" stroke="#2f6db5"/>',
  lay3h: '<rect x="3" y="4" width="18" height="16" rx="1.5" fill="#e5f1fb" stroke="#2f6db5"/><path d="M9 4v16M15 4v16" stroke="#2f6db5"/>',
  lay3l: '<rect x="3" y="4" width="18" height="16" rx="1.5" fill="#e5f1fb" stroke="#2f6db5"/><path d="M11 4v16M11 12h10" stroke="#2f6db5"/>',
  dockR: '<rect x="3" y="4" width="18" height="16" rx="1.5" fill="#fff" stroke="#4d6375"/><rect x="14" y="4" width="7" height="16" fill="#cfe3f5" stroke="#4d6375"/>',
  dockL: '<rect x="3" y="4" width="18" height="16" rx="1.5" fill="#fff" stroke="#4d6375"/><rect x="3" y="4" width="7" height="16" fill="#cfe3f5" stroke="#4d6375"/>',
  dockBoth: '<rect x="3" y="4" width="18" height="16" rx="1.5" fill="#fff" stroke="#4d6375"/><rect x="14" y="4" width="7" height="8" fill="#cfe3f5" stroke="#4d6375"/><rect x="14" y="12" width="7" height="8" fill="#e6f2de" stroke="#4d6375"/>',
  dockNone: '<rect x="3" y="4" width="18" height="16" rx="1.5" fill="#fff" stroke="#4d6375"/><path d="M15 8l4 4-4 4" stroke="#4d6375" fill="none"/>',
  ws: '<rect x="3" y="4" width="8" height="7" fill="#e6f2de" stroke="#3f8422"/><rect x="13" y="4" width="8" height="7" fill="#e5f1fb" stroke="#2f6db5"/><rect x="3" y="13" width="18" height="7" fill="#fff4b8" stroke="#b88a00"/>',
});
VIEWS.splice(3, 0, ['catalog', 'catalog', 'Catalog']);

const LAY = {
  init() {
    const s = SAVE.layout && LAYOUTS[SAVE.layout.mode] ? SAVE.layout : U.clone(WS_PRESETS.default);
    A.lay = Object.assign({ sizes: {}, dockW: 360, propsFrac: 0.5, side: 'right', dock: 'tabs' }, U.clone(s));
    A.panels = [];
    LAY.fitPanels();
    A.ap = 0;
  },
  fitPanels() {
    const n = LAYOUTS[A.lay.mode].n, views = A.lay.views || [];
    while (A.panels.length > n) A.panels.pop();
    for (let i = 0; i < n; i++) {
      if (!A.panels[i]) A.panels[i] = { view: views[i] || VIEW_ORDER.find(v => !A.panels.some(p => p && p.view === v)) || 'buildings', sel: null, devTab: 'objects', paramPage: 0 };
    }
    if (A.ap >= n) A.ap = 0;
  },
  /* the globals A.view / A.sel / A.devTab / A.paramPage always belong to the active panel */
  syncOut() { if (!A.panels || !A.panels[A.ap]) return; Object.assign(A.panels[A.ap], { view: A.view, sel: A.sel, devTab: A.devTab, paramPage: A.paramPage }); },
  load(i) { const pn = A.panels[i]; A.view = pn.view; A.sel = pn.sel; A.devTab = pn.devTab; A.paramPage = pn.paramPage; },
  activate(i) { if (i === A.ap || !A.panels[i]) return; LAY.syncOut(); A.ap = i; LAY.load(i); if (A.sel) A.psel = A.sel; document.querySelectorAll('.pane').forEach(e => e.classList.toggle('active', +e.dataset.panel === i)); },
  /* show a view: use a panel that already shows it, otherwise switch the active panel */
  focusView(v) { const i = A.panels.findIndex(p => p.view === v); if (i >= 0) { LAY.syncOut(); A.ap = i; LAY.load(i); } else A.view = v; },
  resetProject() { if (!A.panels) return; for (const p of A.panels) p.sel = null; A.sel = null; A.psel = null; },
  valid(s) {
    if (!s || !A.p) return null; const p = A.p;
    const chk = { dev: () => P.dev(p, s.id), space: () => P.space(p, s.id), ga: () => P.ga(p, s.id), line: () => p.lines.some(l => `${l.a}.${l.l}` === s.id), area: () => p.areas.some(a => a.a == s.id), main: () => p.mains.some(m => m.num == s.id), middle: () => p.middles.some(m => `${m.main}/${m.num}` === s.id) }[s.t];
    return !chk || chk() ? s : null;
  },
  /* called at the beginning of every workspace render */
  prepare() {
    if (!A.panels) LAY.init();
    LAY.syncOut();
    for (const p of A.panels) p.sel = LAY.valid(p.sel);
    A.sel = A.panels[A.ap].sel;
    const k = JSON.stringify(A.sel);
    if (k !== A._selKey) { A._selKey = k; if (A.sel && A.view !== 'catalog') A.psel = A.sel; }
    A.psel = LAY.valid(A.psel);
    const views = A.panels.map(p => p.view);
    if (JSON.stringify(views) !== JSON.stringify(A.lay.views)) { A.lay.views = views; LAY.save(); }
  },
  save() { SAVE.layout = U.clone(A.lay); persist(); },
  sizes() { const m = A.lay.mode; const s = A.lay.sizes[m]; return s && s.length === (DEFAULT_SIZES[m] || []).length ? s : DEFAULT_SIZES[m]; },
  gridStyle() {
    const m = A.lay.mode, s = LAY.sizes();
    if (m === '1') return 'grid-template:"p0" minmax(0,1fr) / minmax(0,1fr)';
    if (m === '2h') return `grid-template-areas:"p0 s0 p1";grid-template-columns:minmax(0,${s[0]}fr) 5px minmax(0,${s[1]}fr);grid-template-rows:minmax(0,1fr)`;
    if (m === '2v') return `grid-template-areas:"p0" "s0" "p1";grid-template-rows:minmax(0,${s[0]}fr) 5px minmax(0,${s[1]}fr);grid-template-columns:minmax(0,1fr)`;
    if (m === '3h') return `grid-template-areas:"p0 s0 p1 s1 p2";grid-template-columns:minmax(0,${s[0]}fr) 5px minmax(0,${s[1]}fr) 5px minmax(0,${s[2]}fr);grid-template-rows:minmax(0,1fr)`;
    return `grid-template-areas:"p0 s0 p1" "p0 s0 s1" "p0 s0 p2";grid-template-columns:minmax(0,${s[0]}fr) 5px minmax(0,${1 - s[0]}fr);grid-template-rows:minmax(0,${s[1]}fr) 5px minmax(0,${1 - s[1]}fr)`;
  },
  panesHTML() {
    const m = A.lay.mode, act = A.ap, parts = [];
    for (let i = 0; i < A.panels.length; i++) { LAY.load(i); parts.push(LAY.paneHTML(i)); }
    LAY.load(act);
    const spl = { '1': [], '2h': [['s0', 'v']], '2v': [['s0', 'h']], '3h': [['s0', 'v'], ['s1', 'v']], '3l': [['s0', 'v'], ['s1', 'h']] }[m];
    return `<div class="panes" id="panes" style='${LAY.gridStyle()}'>${parts.join('')}${spl.map(([a, o], i) => `<div class="split ${o}" data-split="${i}" style="grid-area:${a}" title="Drag to resize"></div>`).join('')}</div>`;
  },
  paneHTML(i) {
    const n = A.panels.length;
    const tabs = VIEWS.map(v => `<div class="vt ${A.view === v[0] ? 'on' : ''}" data-act="view" data-arg="${v[0]}" title="${v[2]}">${ic(v[1])}<span class="lbl">${v[2]}</span></div>`).join('');
    const btns = `${n < 3 ? `<button class="pane-btn" data-act="paneSplit" data-arg="h" title="Split: new panel on the right">⊞→</button><button class="pane-btn" data-act="paneSplit" data-arg="v" title="Split: new panel below">⊞↓</button>` : ''}${n > 1 ? `<button class="pane-btn" data-act="paneMax" title="Show only this panel">⤢</button><button class="pane-btn" data-act="paneClose" title="Close this panel">✕</button>` : A.lay.prev ? `<button class="pane-btn" data-act="paneRestore" title="Restore the previous layout">⤡</button>` : ''}`;
    return `<div class="pane ${i === A.ap ? 'active' : ''}" data-panel="${i}" style="grid-area:p${i}"><div class="pane-head"><div class="pane-tabs">${tabs}</div><span class="sp"></span>${btns}</div>${viewBody()}</div>`;
  },
  dockHTML() {
    const d = A.lay.dock, mission = A.level ? missionHTML() : '';
    if (d === 'none') return mission ? `<div class="right">${mission}</div>` : '';
    if (d === 'both') return `<div class="right">${mission}<div class="dsec" style="flex:${A.lay.propsFrac}"><div class="rtabs"><div class="t on">Properties</div></div><div class="rbody" data-sk="right">${propsHTML()}</div></div><div class="split h" data-split="dockh" title="Drag to resize"></div><div class="dsec" style="flex:${1 - A.lay.propsFrac}"><div class="rtabs"><div class="t on">Catalog</div></div><div class="rbody" data-sk="right2">${catalogHTML()}</div></div></div>`;
    return `<div class="right">${mission}<div class="rtabs"><div class="t ${A.rightTab === 'props' ? 'on' : ''}" data-act="rightTab" data-arg="props">Properties</div><div class="t ${A.rightTab === 'catalog' ? 'on' : ''}" data-act="rightTab" data-arg="catalog">Catalog</div></div><div class="rbody" data-sk="right">${A.rightTab === 'props' ? propsHTML() : catalogHTML()}</div></div>`;
  },
  mainHTML(center) {
    const dock = LAY.dockHTML(), w = A.lay.dockW;
    if (!dock) return `<div class="main" style="grid-template-columns:minmax(0,1fr)">${center}</div>`;
    const sp = '<div class="split v dockv" data-split="dock" title="Drag to resize"></div>';
    return A.lay.side === 'left' ? `<div class="main" style="grid-template-columns:${w}px 5px minmax(0,1fr)">${dock}${sp}${center}</div>` : `<div class="main" style="grid-template-columns:minmax(0,1fr) 5px ${w}px">${center}${sp}${dock}</div>`;
  },
  ribbon() {
    const m = A.lay.mode, d = A.lay.dock;
    const ws = SAVE.workspaces || {};
    return [
      rgroup('Panel layout', Object.entries(LAYOUTS).map(([k, l]) => rbtn('layMode', 'lay' + k, { '1': 'Single', '2h': 'Side by side', '2v': 'Stacked', '3h': '3 panels', '3l': '1 + 2' }[k], { arg: k, on: m === k, title: l.label }))),
      rgroup('Active panel shows', VIEWS.map(v => rbtn('view', v[1], v[2].split(' ')[0], { arg: v[0], on: A.view === v[0] }))),
      rgroup('Dock', [rbtn('layDock', 'props', 'Props / Catalog', { arg: 'tabs', on: d === 'tabs', title: 'Properties and Catalog as tabs' }), rbtn('layDock', 'dockBoth', 'Both visible', { arg: 'both', on: d === 'both', title: 'Properties and Catalog at the same time' }), rbtn('layDock', 'dockNone', 'Hide dock', { arg: 'none', on: d === 'none' }), rbtn('laySide', A.lay.side === 'left' ? 'dockR' : 'dockL', A.lay.side === 'left' ? 'Dock right' : 'Dock left'), rbtn('toggleBottom', 'monitor', 'Group Monitor', { on: A.bottomOpen })]),
      rgroup('Workspaces', [rbtn('layPresets', 'ws', 'Workspaces'), rbtn('laySaveDlg', 'save', 'Save workspace'), rbtn('layReset', 'restart', 'Reset')]),
    ];
  },
  apply(preset) {
    A.lay = Object.assign({ sizes: {}, dockW: A.lay.dockW || 360, propsFrac: 0.5 }, U.clone(preset));
    A.lay.sizes = Object.assign({}, preset.sizes || {});
    if (A.lay.dock === 'props' || A.lay.dock === 'catalog') { A.rightTab = A.lay.dock; A.lay.dock = 'tabs'; }
    delete A.lay.prev;
    const old = A.panels.map(p => p.sel);
    A.panels = []; LAY.fitPanels();
    A.panels.forEach((p, i) => { p.sel = old[i] || null; });
    A.ap = 0; LAY.load(0); LAY.save(); render();
  },
};

/* ------------------------------ splitters ------------------------------- */
document.addEventListener('mousedown', e => {
  const pe = e.target.closest('[data-panel]');
  if (pe && A.screen === 'work') LAY.activate(+pe.dataset.panel);
  const sp = e.target.closest('[data-split]');
  if (!sp || A.screen !== 'work') return;
  e.preventDefault();
  const key = sp.dataset.split, panes = document.getElementById('panes'), main = document.querySelector('.main');
  const box = (key === 'dock' ? main : key === 'dockh' ? sp.parentElement : panes).getBoundingClientRect();
  const m = A.lay.mode, s0 = LAY.sizes().slice();
  document.body.classList.add('resizing');
  const move = ev => {
    const fx = Math.max(0.12, Math.min(0.88, (ev.clientX - box.left) / box.width)), fy = Math.max(0.12, Math.min(0.88, (ev.clientY - box.top) / box.height));
    if (key === 'dock') { A.lay.dockW = Math.round(Math.max(240, Math.min(720, A.lay.side === 'left' ? ev.clientX - box.left : box.right - ev.clientX))); main.style.gridTemplateColumns = A.lay.side === 'left' ? `${A.lay.dockW}px 5px minmax(0,1fr)` : `minmax(0,1fr) 5px ${A.lay.dockW}px`; return; }
    if (key === 'dockh') { A.lay.propsFrac = fy; const secs = sp.parentElement.querySelectorAll('.dsec'); secs[0].style.flex = fy; secs[1].style.flex = 1 - fy; return; }
    const s = s0.slice();
    if (m === '2h') { s[0] = fx; s[1] = 1 - fx; }
    else if (m === '2v') { s[0] = fy; s[1] = 1 - fy; }
    else if (m === '3h') { if (key === '0') { const r = s0[0] + s0[1]; s[0] = Math.min(fx, r - 0.1); s[1] = r - s[0]; } else { s[1] = Math.max(0.1, fx - s0[0]); s[2] = Math.max(0.1, 1 - s0[0] - s[1]); } }
    else if (m === '3l') { if (key === '0') s[0] = fx; else s[1] = fy; }
    A.lay.sizes[m] = s;
    panes.setAttribute('style', LAY.gridStyle());
  };
  const up = () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); document.body.classList.remove('resizing'); LAY.save(); render(); };
  document.addEventListener('mousemove', move); document.addEventListener('mouseup', up);
}, true);

/* -------------------------------- actions -------------------------------- */
Object.assign(ACT, {
  layMode: a => {
    LAY.syncOut();
    A.lay.mode = a; delete A.lay.prev; A.lay.views = A.panels.map(p => p.view); LAY.fitPanels(); LAY.load(A.ap); LAY.save(); render();
  },
  paneSplit: a => {
    LAY.syncOut();
    const n = A.panels.length; if (n >= 3) return toast('A maximum of 3 panels is possible.', 'warn');
    A.lay.mode = n === 1 ? (a === 'v' ? '2v' : '2h') : (a === 'v' || A.lay.mode === '2v' ? '3l' : '3h');
    const used = A.panels.map(p => p.view);
    A.panels.splice(A.ap + 1, 0, { view: VIEW_ORDER.find(v => !used.includes(v)) || 'catalog', sel: null, devTab: 'objects', paramPage: 0 });
    delete A.lay.prev; A.ap = A.ap + 1; LAY.load(A.ap); LAY.save(); render();
  },
  paneClose: () => {
    LAY.syncOut();
    if (A.panels.length < 2) return;
    A.panels.splice(A.ap, 1);
    A.lay.mode = A.panels.length === 1 ? '1' : (A.lay.mode === '3l' || A.lay.mode === '2v' ? (A.lay.mode === '3l' ? '2h' : '1') : '2h');
    if (A.panels.length === 2 && A.lay.mode === '1') A.lay.mode = '2h';
    A.ap = Math.min(A.ap, A.panels.length - 1); LAY.load(A.ap); delete A.lay.prev; LAY.save(); render();
  },
  paneMax: () => {
    LAY.syncOut();
    A.lay.prev = { mode: A.lay.mode, panels: U.clone(A.panels), ap: A.ap };
    A.panels = [A.panels[A.ap]]; A.ap = 0; A.lay.mode = '1'; LAY.load(0); LAY.save(); render();
  },
  paneRestore: () => {
    LAY.syncOut();
    const pv = A.lay.prev; if (!pv) return;
    pv.panels[pv.ap] = A.panels[0]; A.panels = pv.panels; A.ap = pv.ap; A.lay.mode = pv.mode; delete A.lay.prev; LAY.load(A.ap); LAY.save(); render();
  },
  layDock: a => { A.lay.dock = a; if (a === 'tabs' && !['props', 'catalog'].includes(A.rightTab)) A.rightTab = 'props'; LAY.save(); render(); },
  laySide: () => { A.lay.side = A.lay.side === 'left' ? 'right' : 'left'; LAY.save(); render(); },
  layReset: () => LAY.apply(WS_PRESETS.default),
  layPresets: () => {
    const own = SAVE.workspaces || {};
    const card = (key, w, mine) => `<div class="cat-i" data-act="${mine ? 'layLoadOwn' : 'layPreset'}" data-arg="${E(key)}" style="cursor:pointer"><div class="ci">${ic('lay' + w.mode)}</div><div class="cn"><div><b>${E(w.name)}</b></div><div class="co">${w.views.map(v => (VIEWS.find(x => x[0] === v) || [, , v])[2]).join(' · ')} · dock: ${{ tabs: 'Properties / Catalog', both: 'both visible', none: 'hidden', props: 'Properties', catalog: 'Catalog' }[w.dock] || w.dock}</div></div>${mine ? `<button class="btn sm dang" data-act="layDelOwn" data-arg="${E(key)}">✕</button>` : ''}</div>`;
    modal('Workspaces', `<p>Choose a ready-made workplace or one you saved. You can change any panel afterwards with the view tabs in its header, split it (⊞) or close it (✕), and drag the splitters to resize.</p><div class="sec">Ready-made</div>${Object.entries(WS_PRESETS).map(([k, w]) => card(k, w, false)).join('')}${Object.keys(own).length ? `<div class="sec">My workspaces</div>${Object.entries(own).map(([k, w]) => card(k, w, true)).join('')}` : ''}`, [{ label: 'Close', act: 'closeModal' }], { wide: true });
  },
  layPreset: a => { A.modal = null; LAY.apply(WS_PRESETS[a]); },
  layLoadOwn: (a, el, e) => { if (e.target.closest('[data-act="layDelOwn"]')) return; A.modal = null; LAY.apply(SAVE.workspaces[a]); },
  layDelOwn: (a, el, e) => { e.stopPropagation(); delete SAVE.workspaces[a]; persist(); ACT.layPresets(); },
  laySaveDlg: () => modal('Save workspace', `<div class="frm"><label>Name</label><input type="text" id="wsName" value="My workspace" autofocus></div><p style="font-size:12px;color:var(--tx3)">Saves the panels, their views, sizes and the dock.</p>`, [{ label: 'Cancel', act: 'closeModal' }, { label: 'Save', act: 'laySave', pri: true }]),
  laySave: () => {
    LAY.syncOut();
    const name = val('wsName').trim() || 'My workspace';
    SAVE.workspaces = SAVE.workspaces || {};
    const w = U.clone(A.lay); delete w.prev; w.name = name; w.views = A.panels.map(p => p.view);
    SAVE.workspaces[name.toLowerCase().replace(/\W+/g, '-')] = w; persist();
    A.modal = null; toast(`Workspace "${E(name)}" saved.`, 'ok'); render();
  },
});
