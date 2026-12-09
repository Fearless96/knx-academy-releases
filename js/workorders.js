'use strict';
/* ------------------------------- Work Orders -------------------------------
   750 levels (4401–5150) in one tab: 250 Starter, 250 Medium and 250 Advanced work orders. Every work order is a
   different job and together they cover every step of commissioning a building: wiring the board, the building
   structure, individual addresses, group addresses, linking, downloading, functions & parameters, complete
   projects, service calls / fault finding and multi-line installations. Each job is shown as a work order sheet. */
const WO_BASE = ALL_LEVELS, WO_TOTAL = 750, WO_PER = 250, WO_BATCH = 25, GRAND_TOTAL = WO_BASE + WO_TOTAL;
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
  { id: 'service', name: 'Service call / fault finding', short: 'Service', icon: '🛠', ch: 8, gen: 'fault', work: 'Service & maintenance' },
  { id: 'multi', name: 'Multi-line installation', short: 'Multi-line', icon: '🧭', ch: 9, gen: 'multi', work: 'Commissioning – topology & couplers' },
];
const WO_STREETS = ['Lindenlaan', 'Station Road', 'Kerkstraat', 'Rue des Fleurs', 'Hauptstraße', 'Via Roma', 'Market Square', 'Molenweg', 'Park Avenue', 'Dorpsstraat', 'Calle Mayor', 'Harbour Lane', 'Schoolstraat', 'Mill Street', 'Beukenlaan', 'Ulica Długa'];
const WO_CITIES = ['Utrecht', 'Antwerp', 'Cologne', 'Lyon', 'Bologna', 'Valencia', 'Kraków', 'Leeds', 'Haarlem', 'Ghent', 'Bremen', 'Lille', 'Zwolle', 'Porto'];
const woInfo = n => {
  const i = n - WO_BASE - 1, diff = Math.floor(i / WO_PER), j = i % WO_PER, a = j % WO_ASPECTS.length, idx = Math.floor(j / WO_ASPECTS.length);
  // difficulty grows through the 25 jobs of each kind; the small offset keeps neighbouring jobs from being the same size
  const k = Math.min(99, idx * 4 + ((idx * 7 + a * 3) % 4));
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

function getWorkOrder(n) {
  const w = woInfo(n), asp = w.asp, ch = CHAPTERS[asp.ch];
  const service = asp.id === 'service', trouble = service && w.idx % 2 === 1;   // half of the service calls use the troubleshooting fault injector
  const big = asp.id === 'project' && w.diff === 2 && w.idx >= 20;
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
        return objsFor[asp.gen](r, ke, d);
      });
      data.wo = { no: woNo(n), site: woSite(n), date: woDate(n), prio: WO_DIFFS[w.diff].prio[w.idx % 3], work: asp.work, client: (data.S && data.S.client) || (data.p && data.p.name || '').replace(/^Project /, '') || '—' };
      return data;
    } finally { LVX = { course: 0, extraF: 0 }; }
  };
  return lv;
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
  const diff = Math.min(2, Math.max(0, A.woDiff || 0)), fa = A.woAsp || 'all';
  const tabs = `<div class="courses">${WO_DIFFS.map((x, i) => `<div class="course ${i === diff ? 'on' : ''}" data-act="woDiff" data-arg="${i}"><b>${x.icon} ${x.name} work orders ${woDiffUnlocked(i) ? '' : '🔒'}</b><span>${woDone(i)} / ${WO_PER} completed</span></div>`).join('')}</div>`;
  const chips = `<div class="wochips"><span class="wochip ${fa === 'all' ? 'on' : ''}" data-act="woAsp" data-arg="all">All types</span>${WO_ASPECTS.map(x => `<span class="wochip ${fa === x.id ? 'on' : ''}" data-act="woAsp" data-arg="${x.id}">${x.icon} ${x.short}</span>`).join('')}</div>`;
  let body = '';
  if (!woDiffUnlocked(diff)) body = `<div class="card">🔒 Complete ${WO_BATCH} ${WO_DIFFS[diff - 1].name.toLowerCase()} work orders to unlock the ${WO_DIFFS[diff].name.toLowerCase()} work orders (or enable <i>Unlock all levels</i> in Settings).</div>`;
  else for (let b = 0; b < WO_PER / WO_BATCH; b++) {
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
  return `<h1>Work Orders</h1><p class="lead">${WO_TOTAL} jobs from the planning desk – every one a different assignment, together covering every step of commissioning a KNX installation: wiring, building structure, addresses, group addresses, linking, downloading, parameters, complete jobs, service calls and multi-line installations. ${WO_PER} work orders per difficulty; each week unlocks after 10 completed work orders of the previous week.</p>${tabs}${chips}${body}`;
}
