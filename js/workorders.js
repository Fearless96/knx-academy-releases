'use strict';
/* ------------------------------- Work Orders -------------------------------
   3000 levels (4401–7400) in one tab: 1000 Starter, 1000 Medium and 1000 Advanced work orders. Every work order is a
   different job and together they cover every step of commissioning a building: wiring the board, the building
   structure, individual addresses, group addresses, linking, downloading, functions & parameters, complete
   projects, new installations from scratch, service calls, fault finding, repairs, device replacements and
   multi-line installations. Each job is shown as a work order sheet. */
const WO_BASE = ALL_LEVELS, WO_PER = 1000, WO_TOTAL = 3 * WO_PER, WO_BATCH = 25, WO_PAGE = 10, GRAND_TOTAL = WO_BASE + WO_TOTAL;
const WO_DIFFS = [
  { name: 'Starter', icon: '🟢', prio: ['Normal', 'Normal', 'Low'] },
  { name: 'Medium', icon: '🟠', prio: ['Normal', 'High', 'Normal'] },
  { name: 'Advanced', icon: '🔴', prio: ['High', 'Urgent', 'High'] },
];
const WO_ASPECTS = [
  { id: 'wire', name: 'Wiring the distribution board', short: 'Wiring', icon: '🔌', ch: 0, gen: 'wire', work: 'Installation – wiring' },
  { id: 'bld', name: 'Building structure', short: 'Building', icon: '🏠', ch: 1, gen: 'bld', work: 'Project preparation – building' },
  { id: 'ia', name: 'Individual addresses', short: 'Addresses', icon: '🔢', ch: 2, gen: 'ia', work: 'Project preparation – topology' },
  { id: 'ga', name: 'Group address structure', short: 'Group addr.', icon: '🗂', ch: 3, gen: 'ga', work: 'Project preparation – group addresses' },
  { id: 'link', name: 'Linking group objects', short: 'Linking', icon: '🔗', ch: 4, gen: 'link', work: 'Engineering – linking' },
  { id: 'program', name: 'Downloading / programming', short: 'Download', icon: '⬇', ch: 5, gen: 'program', work: 'Commissioning – download' },
  { id: 'func', name: 'Functions & parameters', short: 'Functions', icon: '⚙', ch: 6, gen: 'func', work: 'Commissioning – parameters' },
  { id: 'project', name: 'Complete installation', short: 'Complete job', icon: '📋', ch: 7, gen: 'project', work: 'Complete commissioning' },
  { id: 'newinst', name: 'New complete installation', short: 'New build', icon: '🏗', ch: 7, gen: 'newinst', work: 'New installation – from scratch' },
  { id: 'service', name: 'Service call / fault finding', short: 'Service', icon: '🛠', ch: 8, gen: 'fault', work: 'Service & maintenance' },
  { id: 'faultfind', name: 'Fault finding', short: 'Fault finding', icon: '🔍', ch: 8, gen: 'faultfind', work: 'Fault finding – cause unknown' },
  { id: 'repair', name: 'Repair', short: 'Repair', icon: '🔧', ch: 8, gen: 'repair', work: 'Repair – known defects' },
  { id: 'replace', name: 'Device replacement', short: 'Replacement', icon: '♻', ch: 5, gen: 'replace', work: 'Replacement of defective devices' },
  { id: 'multi', name: 'Multi-line installation', short: 'Multi-line', icon: '🧭', ch: 9, gen: 'multi', work: 'Commissioning – topology & couplers' },
];
const WO_STREETS = ['Lindenlaan', 'Station Road', 'Kerkstraat', 'Rue des Fleurs', 'Hauptstraße', 'Via Roma', 'Market Square', 'Molenweg', 'Park Avenue', 'Dorpsstraat', 'Calle Mayor', 'Harbour Lane', 'Schoolstraat', 'Mill Street', 'Beukenlaan', 'Ulica Długa'];
const WO_CITIES = ['Utrecht', 'Antwerp', 'Cologne', 'Lyon', 'Bologna', 'Valencia', 'Kraków', 'Leeds', 'Haarlem', 'Ghent', 'Bremen', 'Lille', 'Zwolle', 'Porto'];
const WO_KMAX = Math.ceil(WO_PER / WO_ASPECTS.length) - 1;
const woInfo = n => {
  const i = n - WO_BASE - 1, diff = Math.floor(i / WO_PER), j = i % WO_PER, a = j % WO_ASPECTS.length, idx = Math.floor(j / WO_ASPECTS.length);
  // difficulty grows through the ~70 jobs of each kind; the small offset keeps neighbouring jobs from being the same size
  const k = Math.min(99, Math.floor(idx * 99 / WO_KMAX) + ((idx * 7 + a * 3) % 3));
  return { i, diff, j, a, idx, k, batch: Math.floor(j / WO_BATCH), asp: WO_ASPECTS[a] };
};
const woNo = n => { const w = woInfo(n); return `${'SMA'[w.diff]}-${String(w.j + 1).padStart(3, '0')}`; };
const woSite = n => { const h = (n * 2654435761) >>> 0; return `${WO_STREETS[h % WO_STREETS.length]} ${1 + (h >>> 8) % 180}, ${WO_CITIES[(h >>> 16) % WO_CITIES.length]}`; };
const woDate = n => { const d = new Date(Date.UTC(2027, 0, 4)); d.setUTCDate(d.getUTCDate() + Math.floor(((n - WO_BASE - 1) % WO_PER) / 3)); return d.toISOString().slice(0, 10); };
const woDone = diff => { let c = 0; for (let n = WO_BASE + diff * WO_PER + 1; n <= WO_BASE + (diff + 1) * WO_PER; n++) if (SAVE.levels[n]) c++; return c; };
const woBatchDone = (diff, b) => { let c = 0; const s = WO_BASE + diff * WO_PER + b * WO_BATCH; for (let n = s + 1; n <= s + WO_BATCH; n++) if (SAVE.levels[n]) c++; return c; };
const woDiffUnlocked = diff => SAVE.unlockAll || diff === 0 || woDone(diff - 1) >= WO_BATCH;
const woBatchUnlocked = (diff, b) => woDiffUnlocked(diff) && (SAVE.unlockAll || b === 0 || woBatchDone(diff, b - 1) >= 10);
const woUnlocked = n => { const w = woInfo(n); return w.i >= 0 && w.i < WO_TOTAL && woBatchUnlocked(w.diff, w.batch); };

/* ------------------------- job types of the work orders only ------------------------- */
const woKinds = d => d < 0.3 ? ['switch', 'switch', 'dim', 'blind'] : d < 0.65 ? ['switch', 'dim', 'blind', 'heat', 'presence'] : ['switch', 'dim', 'blind', 'heat', 'presence', 'dali', 'vent', 'wind'];
const woComplaint = brief => { const m = /"([^"]+)"/.exec(brief || ''); return m ? m[1] : 'Something does not work.'; };
const WO_GEN = {
  /* a new building: everything is delivered and placed, nothing else is done yet */
  newinst(r, k, d) {
    const n = Math.min(11, 3 + Math.floor(d * 6)), lines = d >= 0.7 ? 2 : 1;
    const S = build(r, { rooms: Math.min(6, 2 + Math.floor(n / 2)), funcs: funcMix(r, n, woKinds(d), 0.3 + d * 0.3), gas: false, links: false, ia: false, wired: false, conn: false, programmed: false, lines });
    const p = S.p, O = [];
    O.push({ t: 'Complete wiring: bus, mains and loads without errors', c: (p, x) => p.wires.length && !x.w.errors.length && p.devices.filter(d => CAT[d.cat].bus).every(d => x.w.dev[d.id] && x.w.dev[d.id].bus === 'ok') && p.devices.filter(d => CAT[d.cat].kind === 'actuator').every(d => x.w.dev[d.id].mains), how: 'Cabinet tab: PSU mains, red/black bus to all devices, actuator L/N, loads to the outputs.' });
    O.push({ t: 'Every individual address is unique and valid (couplers x.y.0, all other devices 1–255)', c: p => tIaOk(p), how: 'Topology view: give every device an address in its line – couplers .0, the others from 1.' });
    if (lines > 1) O.push({ t: 'Every device has an address in the line it is wired to', c: p => tLinesOk(p, S), how: 'The line follows from the power supply / line coupler the device is wired to (Cabinet).' });
    if (d >= 0.3) O.push({ t: 'Every group address exists with the datapoint type of its function', c: p => tGaOk(p, S), how: 'Switching 1.001, up/down 1.008, stop 1.007, dimming 3.007, control value 5.001, wind alarm 1.005.' });
    O.push({ t: 'Select a bus connection', c: p => !!p.connection });
    for (const f of S.funcs) O.push({ t: fnText(f), c: p => fnWorks(p, 'real', f), how: fnHow(f) + ' Then download the devices.' });
    O.push({ t: 'All devices are programmed (no pending downloads)', c: p => allProgrammed(p) });
    const f = S.funcs[0]; O.push({ t: `Handover: operate "${f.loadName}" in the Simulator with the client`, c: (p, x) => x.seen.has('on:' + f.load) });
    return { S, p, O, view: 'cabinet', brief: `New installation for ${S.client}: ${S.rooms.map(x => x.name).join(', ')}${lines > 1 ? ` on ${lines} lines` : ''}. All devices are delivered and placed – nothing is wired, addressed or programmed yet. Build the installation from scratch and hand it over working.` };
  },
  /* the cause is unknown: only the client's complaint, no fault count and no tip */
  faultfind(r, k, d, w) {
    const subj = [8, 7, 10, 0, 4, 6, 5, 9, 3, 2][w.idx % 10];
    const X = troubleMake(r, subj, Math.max(70, k), d);
    X.brief = `Fault finding at ${X.S.client}: "${woComplaint(X.brief)}" Nobody knows the cause yet – find every fault with the Group Monitor, the Cabinet, the Topology and the download columns, and fix it.`;
    return X;
  },
  /* the defects are already diagnosed and listed on the work order */
  repair(r, k, d, w) {
    const subj = [0, 4, 6, 5, 3, 7, 0, 6, 4, 8][w.idx % 10];
    const X = troubleMake(r, subj, Math.min(69, k), d);
    X.brief = `Repair order for ${X.S.client}. The service desk already diagnosed the defects – repair them and test the installation: ${X.faults.map(h => `<br>• ${U.esc(h)}`).join('')}`;
    return X;
  },
  /* defective devices were swapped for new ones of the same type: factory state, not connected */
  replace(r, k, d) {
    const n = Math.min(10, 3 + Math.floor(d * 5)), lines = d >= 0.75 ? 2 : 1;
    const S = build(r, { rooms: Math.min(6, 1 + Math.ceil(n / 2)), funcs: funcMix(r, n, woKinds(d), 0.35), gas: true, links: true, ia: true, wired: true, programmed: true, lines });
    const p = S.p, O = [];
    const cand = U.shuffle(r, p.devices.filter(x => CAT[x.cat].bus && !isCouplerDev(x) && !CAT[x.cat].psu && (CAT[x.cat].kind === 'actuator' || S.funcs.some(f => f.btn === x.id))));
    const rep = cand.slice(0, Math.min(cand.length, 1 + (d >= 0.35 ? 1 : 0) + (d >= 0.75 ? 1 : 0)));
    for (const D of rep) {
      p.wires = p.wires.filter(x => !x.a.startsWith(D.id + ':') && !x.b.startsWith(D.id + ':'));
      D.loadedIA = null; D.loadedApp = null; D.prog = false;
      const act = CAT[D.cat].kind === 'actuator';
      O.push({ t: `New "${D.name}" is connected again${act ? ' (bus, mains and outputs)' : ' (bus)'}`, c: (p, x) => { const s = x.w.dev[D.id]; return !!s && s.bus === 'ok' && (!act || !!s.mains); }, how: act ? 'Cabinet: red/black bus, L/N mains and the loads back on their outputs.' : 'Cabinet: red core to B+, black core to B−.' });
      O.push({ t: `New "${D.name}" has its individual address and application`, c: p => { const x = P.dev(p, D.id); return !!x.ia && x.loadedIA === x.ia && !!x.loadedApp; }, how: 'Commissioning: press the programming button, download the individual address, then the application.' });
    }
    for (const f of S.funcs) O.push({ t: `Works: ${fnText(f)}`, c: p => fnWorks(p, 'real', f), how: 'Operate it in the Simulator.' });
    O.push({ t: 'No wiring errors or warnings left', c: (p, x) => !x.w.errors.length && !x.w.warnings.length });
    O.push({ t: 'All devices are programmed (no pending downloads)', c: p => allProgrammed(p) });
    return { S, p, O, view: 'cabinet', brief: `Device replacement at ${S.client}: ${rep.map(x => `"${U.esc(x.name)}"`).join(', ')} failed and ${rep.length > 1 ? 'were' : 'was'} swapped for a new device of the same type (factory state 15.15.255, not connected yet). Connect ${rep.length > 1 ? 'them' : 'it'}, program ${rep.length > 1 ? 'them' : 'it'} with the existing project and test every function.` };
  },
};

function getWorkOrder(n) {
  const w = woInfo(n), asp = w.asp, ch = CHAPTERS[asp.ch];
  const service = asp.id === 'service', trouble = service && w.idx % 2 === 1;   // half of the service calls use the troubleshooting fault injector
  const big = asp.id === 'project' && w.diff === 2 && w.idx >= 57;
  const lv = { n, course: w.diff, wo: true, woA: asp.id, chapter: ch, chapIdx: 44 + w.diff, k: w.k, type: 'wo:' + asp.id, base: trouble ? 'trouble' : asp.gen, typeName: asp.name, milestone: false, guided: false };
  lv.title = `Work order ${woNo(n)}  ${asp.name}`;
  lv.make = () => {
    const r = U.rng(n * 2654435761 + 55555);
    const ke = w.diff ? courseK(w.k, w.diff) : w.k, d = Math.min(1, ke / 99);
    LVX = { course: w.diff, extraF: courseExtraF(w.k, w.diff) };
    try {
      const data = withLevelIds('W' + n, () => {
        if (trouble) return troubleMake(r, Math.floor(w.idx / 2) % TROUBLE_CHAPTERS.length, Math.min(99, ke), d);
        if (big) return objsFor.project(r, 80, 1, true);
        return WO_GEN[asp.gen] ? WO_GEN[asp.gen](r, ke, d, w) : objsFor[asp.gen](r, ke, d);
      });
      data.wo = { no: woNo(n), site: woSite(n), date: woDate(n), prio: WO_DIFFS[w.diff].prio[w.idx % 3], work: asp.work, client: (data.S && data.S.client) || (data.p && data.p.name || '').replace(/^Project /, '') || '—' };
      return data;
    } finally { LVX = { course: 0, extraF: 0 }; }
  };
  return lv;
}

/* 1.17 had 250 work orders per difficulty: move Medium/Advanced progress to the new numbers */
function woMigrate(levels) {
  for (let n = 4651; n <= 5150; n++) if (levels[n] != null) { const i = n - 4401, nn = 4401 + Math.floor(i / 250) * 1000 + i % 250; levels[nn] = levels[n]; delete levels[n]; }
}

/* materials list of the work order: devices grouped by product */
function woMaterials(p) {
  const m = {};
  for (const d of (p && p.devices) || []) { const c = CAT[d.cat]; if (!c) continue; const key = c.name; m[key] = m[key] || { n: 0, order: c.order || '', bus: c.bus }; m[key].n++; }
  return Object.entries(m).sort((a, b) => (b[1].bus - a[1].bus) || a[0].localeCompare(b[0]));
}
/* header of the work order sheet (mission panel and intro) */
function woHead(lv, L) {
  const W = L.wo || {}, D = WO_DIFFS[lv.course];
  const f = (k, v) => `<div class="wf"><span>${k}</span><b>${v}</b></div>`;
  return `<div class="wohead"><div class="wotitle"><b>WORK ORDER</b><span class="mono">${E(W.no || '')}</span></div><div class="wogrid">${f('Client', E(W.client || ''))}${f('Site', E(W.site || ''))}${f('Date', E(W.date || ''))}${f('Priority', E(W.prio || ''))}${f('Type of work', E(W.work || ''))}${f('Difficulty', `${D.icon} ${D.name}`)}${f('Technician', E(SAVE.name || '—'))}</div></div>`;
}
function woMaterialsHTML(p) {
  const m = woMaterials(p);
  return m.length ? `<table class="wotab"><tr><th>Qty</th><th>Material</th><th>Order no.</th></tr>${m.map(([k, v]) => `<tr><td>${v.n}×</td><td>${E(k)}</td><td class="mono">${E(v.order)}</td></tr>`).join('')}</table>` : '<p class="sub">No material on site – everything has to be prepared in the project.</p>';
}

/* ------------------------------ Home tab --------------------------------- */
function ordersHTML() {
  const diff = Math.min(2, Math.max(0, A.woDiff || 0)), fa = A.woAsp || 'all', pages = WO_PER / WO_BATCH / WO_PAGE;
  if (A.woPage == null) { let b = 0; while (b < WO_PER / WO_BATCH - 1 && woBatchUnlocked(diff, b + 1) && woBatchDone(diff, b) >= WO_BATCH) b++; A.woPage = Math.floor(b / WO_PAGE); }
  const pg = Math.min(pages - 1, Math.max(0, A.woPage));
  const tabs = `<div class="courses">${WO_DIFFS.map((x, i) => `<div class="course ${i === diff ? 'on' : ''}" data-act="woDiff" data-arg="${i}"><b>${x.icon} ${x.name} work orders ${woDiffUnlocked(i) ? '' : '🔒'}</b><span>${woDone(i)} / ${WO_PER} completed</span></div>`).join('')}</div>`;
  const chips = `<div class="wochips"><span class="wochip ${fa === 'all' ? 'on' : ''}" data-act="woAsp" data-arg="all">All types</span>${WO_ASPECTS.map(x => `<span class="wochip ${fa === x.id ? 'on' : ''}" data-act="woAsp" data-arg="${x.id}">${x.icon} ${x.short}</span>`).join('')}</div>`;
  let body = '';
  if (!woDiffUnlocked(diff)) body = `<div class="card">🔒 Complete ${WO_BATCH} ${WO_DIFFS[diff - 1].name.toLowerCase()} work orders to unlock the ${WO_DIFFS[diff].name.toLowerCase()} work orders (or enable <i>Unlock all levels</i> in Settings).</div>`;
  else for (let b = pg * WO_PAGE; b < (pg + 1) * WO_PAGE; b++) {
    const un = woBatchUnlocked(diff, b), cards = [];
    for (let j = b * WO_BATCH; j < (b + 1) * WO_BATCH; j++) {
      const n = WO_BASE + diff * WO_PER + j + 1, w = woInfo(n);
      if (fa !== 'all' && w.asp.id !== fa) continue;
      const st = SAVE.levels[n];
      cards.push(`<div class="wocard ${st ? 'done' : ''} ${un ? '' : 'locked'}" ${un ? `data-act="startLevel" data-arg="${n}"` : ''} title="${E(w.asp.name)}"><div class="won mono">${woNo(n)}</div><div class="woa">${w.asp.icon} ${w.asp.short}</div><div class="wos">${E(woSite(n))}</div><div class="wost">${st ? '★'.repeat(st) + '☆'.repeat(3 - st) : un ? '<span class="open">open</span>' : '🔒'}</div></div>`);
    }
    if (!cards.length) continue;
    body += `<h3 class="wobh">Week ${b + 1} <span>${woBatchDone(diff, b)} / ${WO_BATCH}${un ? '' : ' · 🔒 complete 10 work orders of week ' + b + ' first'}</span></h3><div class="wogridc">${cards.join('')}</div>`;
  }
  const pager = `<div class="wochips wopages">${Array.from({ length: pages }, (_, i) => `<span class="wochip ${i === pg ? 'on' : ''}" data-act="woPage" data-arg="${i}">Weeks ${i * WO_PAGE + 1}–${(i + 1) * WO_PAGE}${woBatchUnlocked(diff, i * WO_PAGE) ? '' : ' 🔒'}</span>`).join('')}</div>`;
  return `<h1>Work Orders</h1><p class="lead">${WO_TOTAL} jobs from the planning desk – every one a different assignment, together covering every step of commissioning a KNX installation: wiring, building structure, addresses, group addresses, linking, downloading, parameters, complete jobs, new installations, service calls, fault finding, repairs, device replacements and multi-line installations. ${WO_PER} work orders per difficulty; each week unlocks after 10 completed work orders of the previous week.</p>${tabs}${pager}${chips}${body}${pager}`;
}
