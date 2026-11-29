/* =====================================================================
   KNX Academy – Product catalogue: browse all products, add your own
   Own products are based on a device type (application) of the catalogue, so they work everywhere:
   wiring, terminals, parameters, group objects, simulator and 3D. Stored in SAVE.customCat (synced).
   ===================================================================== */
'use strict';

const PCAT = {
  /* device types an own product can be based on: the built-in product that supplies the application */
  TYPES: [
    ['button', 'btn4', 'Push button', { ch: [1, 8], aux: true }],
    ['switch', 'sa4', 'Switch actuator', { ch: [1, 24], din: true }],
    ['dimmer', 'da2', 'Dimming actuator', { ch: [1, 12], din: true }],
    ['dali', 'dali', 'DALI gateway', { ch: [1, 16], din: true, label: 'Groups' }],
    ['blind', 'ba2', 'Blind actuator', { ch: [1, 12], din: true }],
    ['heating', 'ha4', 'Heating actuator', { ch: [1, 24], din: true }],
    ['binary', 'bi4', 'Binary input', { ch: [1, 16], dinChoice: true }],
    ['presence', 'pd', 'Presence / motion detector', { outdoor: true }],
    ['rtc', 'rtc', 'Room temperature controller', {}],
    ['aq', 'aq', 'Air quality sensor', {}],
    ['weather', 'ws3', 'Weather sensor', { aux: true, outdoor: true }],
    ['meter', 'em', 'Energy meter', { din: true }],
    ['logic', 'lm', 'Logic / time / visualisation', { din: true }],
    ['psu', 'psu', 'Bus power supply', { din: true, auxOut: true }],
    ['lamp', 'lamp', 'Load: lamp (switched)', {}],
    ['dlamp', 'dlamp', 'Load: dimmable lamp', {}],
    ['dalilamp', 'dalilamp', 'Load: DALI light', {}],
    ['motor', 'motor', 'Load: blind / shutter motor', {}],
    ['valve', 'valve', 'Load: valve drive', {}],
  ],
  type: t => PCAT.TYPES.find(x => x[0] === t),
  terms(t, ch, aux, auxOut) {
    const B = ['B+', 'B-'], LN = ['L', 'N'];
    switch (t) {
      case 'switch': case 'dimmer': case 'heating': return [...B, ...LN, ...outs('O', ch)];
      case 'blind': { const o = []; for (let i = 1; i <= ch; i++) o.push('U' + i, 'D' + i); return [...B, ...LN, ...o]; }
      case 'button': case 'weather': return aux ? [...B, 'A+', 'A-'] : B;
      case 'psu': return auxOut ? [...LN, ...B, 'A+', 'A-'] : [...LN, ...B];
      default: return CAT[PCAT.type(t)[1]].terms.slice();
    }
  },
  /* build the CAT entry of an own product from its stored definition */
  build(u) {
    const T = PCAT.type(u.type); if (!T) return null;
    const base = CAT[T[1]], o = T[3], ch = o.ch ? Math.max(o.ch[0], Math.min(o.ch[1], +u.ch || o.ch[0])) : base.ch;
    const din = o.dinChoice ? !!u.din : base.din;
    const c = Object.assign({}, base, {
      name: u.name, order: u.order || '—', group: base.group, info: u.info || base.info, custom: true, maker: u.maker || 'Own product', hidden: !!u.hidden,
      ch, din, w: din ? Math.max(1, Math.min(12, +u.w || base.w || 2)) : undefined,
      aux: o.aux ? !!u.aux : base.aux, auxOut: o.auxOut ? !!u.auxOut : base.auxOut, outdoor: o.outdoor ? !!u.outdoor : base.outdoor,
    });
    if (c.auxOut === undefined) delete c.auxOut;
    c.terms = PCAT.terms(u.type, ch, c.aux, c.auxOut);
    return c;
  },
  register() {
    for (const k of Object.keys(CAT)) if (k.startsWith('u_') && !(SAVE.customCat || {})[k]) delete CAT[k];
    for (const [k, u] of Object.entries(SAVE.customCat || {})) { const c = PCAT.build(u); if (c) CAT[k] = c; }
  },
  usedIn(k) {
    const pr = store.get(PROJ_KEY, {});
    return Object.values(pr).filter(x => x && x.data && (x.data.devices || []).some(d => d.cat === k)).map(x => x.name);
  },
  form(u) {
    const T = PCAT.type(u.type), o = T[3], base = CAT[T[1]];
    const sel = PCAT.TYPES.map(([k, , l]) => `<option value="${k}" ${k === u.type ? 'selected' : ''}>${l}</option>`).join('');
    const din = o.dinChoice ? !!u.din : base.din;
    return `<div class="frm" style="max-width:560px">
      <label>Device type</label><select id="pcType" data-chg="pcType">${sel}</select>
      <label>Product name</label><input type="text" id="pcName" value="${E(u.name || '')}" placeholder="e.g. Switch Actuator 6-fold 16 A" autofocus>
      <label>Manufacturer</label><input type="text" id="pcMaker" value="${E(u.maker || '')}" placeholder="e.g. your supplier">
      <label>Order number</label><input type="text" id="pcOrder" value="${E(u.order || '')}" placeholder="e.g. SA6.16">
      ${o.ch ? `<label>${o.label || 'Channels'} (${o.ch[0]}–${o.ch[1]})</label><input type="number" id="pcCh" min="${o.ch[0]}" max="${o.ch[1]}" value="${u.ch || base.ch || o.ch[0]}">` : ''}
      ${o.dinChoice ? `<label>Mounting</label><select id="pcDin"><option value="0" ${!din ? 'selected' : ''}>Flush-mounted (in a room)</option><option value="1" ${din ? 'selected' : ''}>DIN rail (distribution board)</option></select>` : ''}
      ${din || o.dinChoice ? `<label>Width on the DIN rail (TE, 1–12)</label><input type="number" id="pcW" min="1" max="12" value="${u.w || base.w || 2}">` : ''}
      ${o.aux ? `<label>Auxiliary voltage</label><label style="font-weight:400"><input type="checkbox" id="pcAux" ${u.aux ? 'checked' : ''}> needs aux voltage (A+/A−)</label>` : ''}
      ${o.auxOut ? `<label>Aux output</label><label style="font-weight:400"><input type="checkbox" id="pcAuxOut" ${u.auxOut ? 'checked' : ''}> has an unchoked aux output (A+/A−)</label>` : ''}
      ${o.outdoor ? `<label>Mounting place</label><label style="font-weight:400"><input type="checkbox" id="pcOut" ${u.outdoor ? 'checked' : ''}> outdoor device</label>` : ''}
      <label>Description</label><textarea id="pcInfo" rows="3" style="width:100%">${E(u.info || '')}</textarea>
    </div><p class="sub">It works like the catalogue's <b>${E(base.name)}</b>: same group objects, parameters and wiring rules – with your name, channels and terminals.</p>`;
  },
  readForm() {
    const v = id => { const e = document.getElementById(id); return e ? (e.type === 'checkbox' ? e.checked : e.value) : undefined; };
    return { type: v('pcType'), name: (v('pcName') || '').trim(), maker: (v('pcMaker') || '').trim(), order: (v('pcOrder') || '').trim(), ch: v('pcCh'), din: v('pcDin') === '1', w: v('pcW'), aux: !!v('pcAux'), auxOut: !!v('pcAuxOut'), outdoor: !!v('pcOut'), info: (v('pcInfo') || '').trim() };
  },
};

/* home tab "Product Catalog" */
function productCatalogHTML() {
  const q = (A.pcSearch || '').toLowerCase(), groups = {};
  const all = Object.entries(CAT).filter(([, c]) => !c.hidden);
  for (const [k, c] of all) if (!q || (c.name + c.order + c.group + (c.maker || '')).toLowerCase().includes(q)) (groups[c.group] = groups[c.group] || []).push([k, c]);
  const own = all.filter(([, c]) => c.custom).length;
  const sel = A.pcSel && CAT[A.pcSel] && !CAT[A.pcSel].hidden ? A.pcSel : all[0][0], c = CAT[sel];
  const typeOf = k => { const c = CAT[k]; if (c.custom) { const u = SAVE.customCat[k]; return PCAT.type(u.type)[2]; } return { button: 'Push button', switch: 'Switch actuator', dimmer: c.dali ? 'DALI gateway' : 'Dimming actuator', blind: 'Blind actuator', heating: 'Heating actuator', binary: 'Binary input', presence: 'Presence / motion detector', rtc: 'Room temperature controller', aq: 'Air quality sensor', weather: 'Weather sensor', meter: 'Energy meter', logic: 'Logic module' }[c.app] || (c.psu ? 'Bus power supply' : c.kind === 'load' ? 'Load (non-KNX)' : 'System device'); };
  const detail = `<div class="card pcdet"><div class="pch"><h2 style="margin:0">${E(c.name)}</h2>${c.custom ? '<span class="badge ok">own product</span>' : ''}</div>
    <table class="grid" style="margin:8px 0"><tr><td>Order number</td><td class="mono">${E(c.order)}</td></tr><tr><td>Manufacturer</td><td>${E(c.maker || 'Voltara (training catalogue)')}</td></tr><tr><td>Group</td><td>${E(c.group)}</td></tr><tr><td>Device type</td><td>${E(typeOf(sel))}</td></tr>
    ${c.ch ? `<tr><td>${c.dali ? 'Groups' : 'Channels'}</td><td>${c.ch}</td></tr>` : ''}<tr><td>Mounting</td><td>${c.din ? `DIN rail, ${c.w || 2} TE` : c.kind === 'load' ? 'in the room (not a bus device)' : c.outdoor ? 'outdoor' : 'in the room'}</td></tr>
    <tr><td>Supply</td><td>${c.psu ? '230 V in, 29 V bus out' + (c.auxOut ? ' + aux output' : '') : [c.bus ? 'KNX bus' : '', c.aux ? 'aux voltage' : '', c.kind === 'actuator' || c.mains ? '230 V' : '', c.kind === 'load' ? '230 V load' : ''].filter(Boolean).join(' + ') || '—'}</td></tr>
    <tr><td>Terminals</td><td>${c.terms.map(t => `<span class="chip">${t === 'B-' ? 'B−' : t}</span>`).join(' ')}</td></tr></table>
    <p>${E(c.info)}</p>${c.custom ? `<button class="btn" data-act="pcEdit" data-arg="${sel}">✎ Edit</button> <button class="btn dang" data-act="pcDel" data-arg="${sel}">✕ Delete</button>` : `<button class="btn" data-act="pcCopy" data-arg="${sel}">⧉ Use as template for an own product</button>`}</div>`;
  return `<h1>Product Catalog</h1><p class="lead">All ${all.length} products${own ? ` (${own} of them your own)` : ''}. Add your own products – they work in Free Practice like the built-in ones.</p>
  <div class="card" style="display:flex;align-items:center;flex-wrap:wrap"><input type="text" placeholder="Search name, order number, manufacturer…" value="${E(A.pcSearch || '')}" data-chg="pcSearch" style="flex:1;min-width:200px;margin:0 10px 0 0"><button class="btn pri" data-act="pcNew">＋ New product</button></div>
  <div class="pcgrid"><div class="card pclist" data-sk="pclist">${Object.entries(groups).map(([g, items]) => `<div class="cat-g">${E(g)} <span style="font-weight:400;color:var(--tx3)">(${items.length})</span></div>${items.map(([k, x]) => `<div class="li ${k === sel ? 'on' : ''}" data-act="pcSel" data-arg="${k}"><span class="pn">${x.custom ? '★ ' : ''}${E(x.name)}</span><span class="sub po">${E(x.order)}</span></div>`).join('')}`).join('') || '<p>No product found.</p>'}</div>${detail}</div>`;
}

Object.assign(ACT, {
  pcSel: a => { A.pcSel = a; render(); },
  pcNew: () => { A.pcDraft = { type: 'switch', ch: 6, w: 6 }; ACT.pcForm(); },
  pcCopy: a => {
    const c = CAT[a], t = PCAT.TYPES.find(x => x[1] === a) || PCAT.TYPES.find(x => CAT[x[1]].app && CAT[x[1]].app === c.app && !!CAT[x[1]].dali === !!c.dali) || PCAT.TYPES.find(x => CAT[x[1]].load && CAT[x[1]].load === c.load) || (c.psu && PCAT.type('psu'));
    if (!t) return toast('This product type cannot be used as a template.', 'warn');
    A.pcDraft = { type: t[0], name: c.name + ' (copy)', order: c.order, ch: c.ch, w: c.w, din: c.din, aux: c.aux, auxOut: c.auxOut, outdoor: c.outdoor, info: c.info }; ACT.pcForm();
  },
  pcEdit: a => { A.pcDraft = Object.assign({ key: a }, SAVE.customCat[a]); ACT.pcForm(); },
  pcForm: () => modal(A.pcDraft.key ? 'Edit product' : 'New product', PCAT.form(A.pcDraft), [{ label: 'Cancel', act: 'closeModal' }, { label: A.pcDraft.key ? 'Save' : '＋ Add to catalog', act: 'pcSave', pri: true }], { wide: true }),
  pcSave: () => {
    const u = PCAT.readForm();
    if (!u.name) return toast('Give the product a name.', 'warn');
    if (Object.entries(CAT).some(([k, c]) => c.name.toLowerCase() === u.name.toLowerCase() && k !== A.pcDraft.key && !c.hidden)) return toast('A product with this name already exists.', 'warn');
    const key = A.pcDraft.key || 'u_' + U.uid('p').replace(/\W/g, '');
    SAVE.customCat = SAVE.customCat || {}; SAVE.customCat[key] = u; persist(); PCAT.register();
    A.pcSel = key; A.modal = null; A.homeTab = 'catalog'; render();
    toast(`✓ "${E(u.name)}" is in the catalog – also in Free Practice.`, 'ok');
  },
  pcDel: a => {
    const used = PCAT.usedIn(a);
    modal('Delete product', `<p>Delete <b>${E(CAT[a].name)}</b> from the catalog?</p>${used.length ? `<p>It is used in: <b>${used.map(E).join(', ')}</b>. It disappears from the catalog, but stays in these projects.</p>` : ''}`, [{ label: 'Cancel', act: 'closeModal' }, { label: 'Delete', act: 'pcDoDel', arg: a, pri: true }]);
  },
  pcDoDel: a => {
    if (PCAT.usedIn(a).length) SAVE.customCat[a].hidden = true; else delete SAVE.customCat[a];
    persist(); PCAT.register(); A.pcSel = null; A.modal = null; render();
  },
});
Object.assign(CHG, {
  pcSearch: el => { A.pcSearch = el.value; render(); const i = document.querySelector('[data-chg="pcSearch"]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } },
  pcType: el => { A.pcDraft = Object.assign(PCAT.readForm(), { key: A.pcDraft.key, type: el.value, ch: undefined, w: undefined }); ACT.pcForm(); },
});
PCAT.register();
