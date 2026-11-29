/* =====================================================================
   KNX Academy – Installer Mode (first person): site model, install
   actions, customer orders and 500 levels.   No DOM / no 3D in here.
   ===================================================================== */
'use strict';

const INST_TOTAL = 500;
const INST_CHAPTERS = [
  { n: 1, title: 'First Week on Site', sub: 'Mount devices, pull cables, connect cores, measure', lesson: 'install', who: 'tim',
    intro: 'Welcome to the site! The distribution board is already built by the workshop. Your job: mount the devices from the customer order, pull the right cables to the cabinet, connect every core at both ends and measure. Walk with WASD, look with the mouse, E is your main action.' },
  { n: 2, title: 'Cabinet Builder', sub: 'Distribution boards, DIN rails, devices and cabinet wiring', lesson: 'install', who: 'tim',
    intro: 'The electricians pulled all cables and connected the field devices. Now you build the cabinet: mount the distribution board, the DIN rails, snap on the devices from the order, wire the feed, the bus and the actuators, and land every incoming cable.' },
  { n: 3, title: 'Rough-in & Final Fix', sub: 'Lighting, blinds, heating, DALI, aux voltage and PE', lesson: 'modern', who: 'ruben',
    intro: 'Bigger orders now: lights on NYM-J 3×1.5, blinds on 5-core cable, valves, DALI lighting, weather stations on aux voltage. The cabinet hangs on the wall with its rails – everything else is yours.' },
  { n: 4, title: 'Service & Extensions', sub: 'Measure, find faults and extend installations', lesson: 'trouble', who: 'lena',
    intro: 'Service calls and extensions. Bring the multimeter: measure the bus voltage, check PE and find what the last installer did wrong. Some customers just want an extra room – extend their installation cleanly.' },
  { n: 5, title: 'Master Installer', sub: 'Complete projects from A to Z', lesson: 'install', who: 'ivo',
    intro: 'Final stage: empty buildings and complete customer orders. Cabinet size, rails, devices, cables, connections, measurements and the handover test – A to Z, all on your own.' },
];
const CORES = { bus: ['red', 'black', 'yellow', 'white'], nym3: ['brown', 'blue', 'gy'], nym5: ['brown', 'black', 'grey', 'blue', 'gy'] };
const CABLES = {
  bus: { name: 'KNX bus cable J-Y(St)Y 2×2×0.8 (green)', short: 'KNX bus cable', group: 'bus', css: '#2f9e44' },
  nym3: { name: 'NYM-J 3×1.5 mm² (L, N, PE)', short: 'NYM-J 3×1.5', group: 'nym', css: '#d8d8d8' },
  nym5: { name: 'NYM-J 5×1.5 mm² (5 cores)', short: 'NYM-J 5×1.5', group: 'nym', css: '#b9b9b9' },
};
const CAB_SIZES = [1, 2, 3, 4, 6];
const RAIL_TE = 12;
const ROOM_W = 5, ROOM_D = 4.4, CEIL = 2.6;
const fieldKind = cat => { const c = CAT[cat]; if (c.din || c.psu) return null; if (c.kind === 'load') return { lamp: 'ceiling', dim: 'ceiling', dali: 'ceiling', blind: 'window', valve: 'radiator' }[c.load]; if (c.model === 'ceiling') return 'ceiling'; if (c.outdoor) return 'outside'; return 'wall'; };
const instLetter = i => (i >= 26 ? String.fromCharCode(65 + Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26));

/* ------------------------------- Site layout ----------------------------- */
function instLayout(p, opts = {}) {
  const dist = p.spaces.find(s => s.type === 'dist');
  let rooms;
  if (opts.free) {
    // free practice: every room, corridor and further distribution board of every floor gets a place on site
    const floors = p.spaces.filter(s => s.type === 'floor');
    const label = s => floors.length > 1 && P.space(p, s.parent) && P.space(p, s.parent).type === 'floor' ? `${s.name} (${P.space(p, s.parent).name})` : s.name;
    rooms = [dist ? { id: dist.id, type: 'dist', name: 'Utility room' } : { id: '__util', type: 'dist', name: 'Utility room' },
      ...p.spaces.filter(s => (s.type === 'room' || s.type === 'corridor' || s.type === 'dist') && (!dist || s.id !== dist.id)).map(s => ({ id: s.id, type: s.type, name: label(s) }))];
  } else rooms = [dist, ...p.spaces.filter(s => s.type === 'room')];
  const cols = rooms.length <= 2 ? rooms.length : rooms.length <= 4 ? 2 : rooms.length <= 9 ? 3 : 4;
  const L = rooms.map((s, i) => { const col = i % cols, row = Math.floor(i / cols); return { id: s.id, name: i === 0 ? 'Utility room' : s.name, col, row, x0: col * ROOM_W, z0: row * ROOM_D, x1: col * ROOM_W + ROOM_W, z1: row * ROOM_D + ROOM_D }; });
  const at = (c, r) => L.find(x => x.col === c && x.row === r);
  const walls = [];
  for (const R of L) {
    const n = at(R.col, R.row - 1), w = at(R.col - 1, R.row), s = at(R.col, R.row + 1), e = at(R.col + 1, R.row);
    walls.push({ x0: R.x0, z0: R.z0, x1: R.x1, z1: R.z0, door: !!n, ext: !n });
    walls.push({ x0: R.x0, z0: R.z0, x1: R.x0, z1: R.z1, door: !!w, ext: !w });
    if (!s) walls.push({ x0: R.x0, z0: R.z1, x1: R.x1, z1: R.z1, door: false, ext: true });
    if (!e) walls.push({ x0: R.x1, z0: R.z0, x1: R.x1, z1: R.z1, door: false, ext: true });
    R.ext = { north: !n, west: !w, south: !s, east: !e };
  }
  return { rooms: L, walls, w: Math.max(...L.map(r => r.x1)), d: Math.max(...L.map(r => r.z1)) };
}
function sidePos(R, side, t, y) {
  const o = 0.09;
  if (side === 'west') return { pos: [R.x0 + o, y, R.z0 + t * (R.z1 - R.z0)], n: [1, 0] };
  if (side === 'east') return { pos: [R.x1 - o, y, R.z0 + t * (R.z1 - R.z0)], n: [-1, 0] };
  if (side === 'north') return { pos: [R.x0 + t * (R.x1 - R.x0), y, R.z0 + o], n: [0, 1] };
  return { pos: [R.x0 + t * (R.x1 - R.x0), y, R.z1 - o], n: [0, -1] };
}
function instSpots(p, lay, opts = {}) {
  const spots = [];
  const util = lay.rooms[0];
  const inLayout = new Set(lay.rooms.map(r => r.id));
  spots.push(Object.assign({ id: 'spot_cab1', kind: 'cabinet', room: util.id, cab: 'cab1' }, sidePos(util, 'north', 0.35, 1.25)));
  for (const R of lay.rooms) {
    const devs = p.devices.filter(d => fieldKind(d.cat) && (d.space === R.id || (opts.free && R === util && !inLayout.has(d.space))));
    const extSides = ['south', 'east', 'north', 'west'].filter(s => R.ext[s]);
    const exSide = extSides[0] || 'east';
    const wallT = [0.18, 0.3, 0.72, 0.84, 0.1, 0.9, 0.4, 0.6];
    const ceilP = [[0.5, 0.5], [0.3, 0.3], [0.7, 0.7], [0.3, 0.7], [0.7, 0.3], [0.5, 0.22], [0.5, 0.8], [0.22, 0.5]];
    const winT = [0.5, 0.25, 0.75, 0.12, 0.88];
    let wi = 0, ci = 0, xi = 0, oi = 0;
    for (const d of devs) {
      const k = fieldKind(d.cat);
      let sp;
      if (k === 'wall') sp = sidePos(R, R.id === util.id ? 'east' : 'west', wallT[wi++ % wallT.length], { tp: 1.45, rtc: 1.5, aq: 1.6 }[d.cat] || 1.05);
      else if (k === 'ceiling') { const [a, b] = ceilP[ci++ % ceilP.length]; sp = { pos: [R.x0 + a * ROOM_W, CEIL - 0.03, R.z0 + b * ROOM_D], n: [0, 0] }; }
      else if (k === 'window') sp = sidePos(R, exSide, winT[xi++ % winT.length], 2.32);
      else if (k === 'radiator') sp = sidePos(R, exSide, winT[xi++ % winT.length], 0.74);
      else sp = sidePos(R, exSide, 0.92 - 0.1 * oi++, 2.3);
      spots.push(Object.assign({ id: 'spot_' + d.id, kind: k, room: R.id, dev: d.id, cat: d.cat, side: k === 'ceiling' ? null : (k === 'wall' ? (R.id === util.id ? 'east' : 'west') : exSide) }, sp));
    }
  }
  return spots;
}

/* ------------------------------ Model helpers ---------------------------- */
const IN = {
  cab: (p, id = 'cab1') => p.inst.cabs.find(c => c.id === id),
  spot: (p, id) => p.inst.spots.find(s => s.id === id),
  spotOfDev: (p, d) => p.inst.spots.find(s => s.dev === d.id),
  cable: (p, id) => p.inst.cables.find(c => c.id === id),
  te: d => CAT[d.cat].w || 2,
  rowTE: (p, cab, row) => cab.mods[row].reduce((a, id) => a + IN.te(P.dev(p, id)), 0),
  dinDevs: p => p.devices.filter(d => CAT[d.cat].din),
  fieldDevs: p => p.devices.filter(d => fieldKind(d.cat)),
  locPos(p, loc) { const [t, id] = loc.split(':'); if (t === 'cab') return IN.spot(p, 'spot_' + id).pos; const d = P.dev(p, id); const s = d && IN.spotOfDev(p, d); return s ? s.pos : [0, 0, 0]; },
  locName(p, loc) { const [t, id] = loc.split(':'); return t === 'cab' ? 'distribution board' : (P.dev(p, id) || {}).name; },
  locReady(p, loc) { const [t, id] = loc.split(':'); if (t === 'cab') return IN.cab(p, id).rows > 0; const d = P.dev(p, id); return !!d && d.inst.st === 'mounted'; },
  coreNode: (cid, end, core) => `k${cid}${end}:${core}`,
  parseNode(k) { const m = /^k(c\d+)([ab]):(\w+)$/.exec(k); return m ? { cid: m[1], end: m[2], core: m[3] } : null; },
  dropWiresOf(p, devId) { p.wires = p.wires.filter(w => !w.a.startsWith(devId + ':') && !w.b.startsWith(devId + ':')); },
  /* ------------- actions (return an error text or null) ------------- */
  mountCab(p, cabId, rows) {
    const c = IN.cab(p, cabId); if (c.rows) return 'A distribution board is already mounted here. Remove it first (Q).';
    c.rows = rows; c.rails = Array(rows).fill(false); c.mods = Array.from({ length: rows }, () => []); return null;
  },
  unmountCab(p, cabId) {
    const c = IN.cab(p, cabId); if (!c.rows) return 'There is no distribution board.';
    if (c.mods.some(m => m.length)) return 'Remove all devices from the DIN rails first.';
    if (p.wires.some(w => !w.internal && (w.a.startsWith('supply:') || w.b.startsWith('supply:')))) return 'Disconnect the wires on the mains feed first.';
    for (const cb of p.inst.cables) if (cb.a === 'cab:' + cabId || cb.b === 'cab:' + cabId) p.wires = p.wires.filter(w => !(w.cid === cb.id && w.link && IN.parseNode(w.a) && IN.parseNode(w.a).end === (cb.a === 'cab:' + cabId ? 'a' : 'b')));
    c.rows = 0; c.rails = []; c.mods = []; return null;
  },
  addRail(p, cabId, row) { const c = IN.cab(p, cabId); if (!c.rows) return 'Mount the distribution board first.'; if (c.rails[row]) return 'There is already a DIN rail in this row.'; c.rails[row] = true; return null; },
  removeRail(p, cabId, row) { const c = IN.cab(p, cabId); if (c.mods[row].length) return 'Remove the devices from this rail first.'; c.rails[row] = false; return null; },
  snap(p, cabId, row, devId) {
    const c = IN.cab(p, cabId), d = P.dev(p, devId);
    if (!c.rows) return 'Mount the distribution board first.';
    if (!c.rails[row]) return `Row ${row + 1} has no DIN rail yet.`;
    if (!CAT[d.cat].din) return `"${d.name}" is not a DIN-rail device.`;
    if (d.inst.st !== 'van') return `"${d.name}" is already installed.`;
    if (IN.rowTE(p, c, row) + IN.te(d) > RAIL_TE) return `Not enough space on row ${row + 1}: ${RAIL_TE - IN.rowTE(p, c, row)} TE free, "${d.name}" needs ${IN.te(d)} TE.`;
    c.mods[row].push(d.id); d.inst = { st: 'rail', cab: cabId, row }; return null;
  },
  unsnap(p, devId) { const d = P.dev(p, devId); const c = IN.cab(p, d.inst.cab); if (c) c.mods[d.inst.row] = c.mods[d.inst.row].filter(x => x !== devId); IN.dropWiresOf(p, devId); d.inst = { st: 'van' }; return null; },
  mount(p, spotId, devId) {
    const s = IN.spot(p, spotId), d = P.dev(p, devId);
    if (!s || s.dev !== devId) return 'This device does not belong on this spot.';
    if (d.inst.st === 'mounted') return 'Already mounted.';
    d.inst = { st: 'mounted', spot: spotId }; return null;
  },
  unmount(p, devId) {
    const d = P.dev(p, devId);
    for (const cb of p.inst.cables.filter(c => c.a === 'dev:' + devId || c.b === 'dev:' + devId)) IN.removeCable(p, cb.id);
    IN.dropWiresOf(p, devId); d.inst = { st: 'van' }; return null;
  },
  pull(p, type, a, b) {
    if (a === b) return 'Start and end of a cable must be different.';
    if (!IN.locReady(p, a) || !IN.locReady(p, b)) return 'Both ends must be mounted (device or distribution board) before you pull a cable.';
    const pa = IN.locPos(p, a), pb = IN.locPos(p, b);
    const len = Math.abs(pa[0] - pb[0]) + Math.abs(pa[2] - pb[2]) + (CEIL - pa[1]) + (CEIL - pb[1]) + 1;
    const id = 'c' + (++p.inst.seq);
    p.inst.cables.push({ id, type, a, b, len: Math.round(len * 10) / 10 });
    for (const core of CORES[type]) p.wires.push({ id: U.uid('w'), a: IN.coreNode(id, 'a', core), b: IN.coreNode(id, 'b', core), color: core, cable: CABLES[type].group, cid: id, internal: true });
    return null;
  },
  removeCable(p, cid) { p.inst.cables = p.inst.cables.filter(c => c.id !== cid); p.wires = p.wires.filter(w => w.cid !== cid); return null; },
  /* connect a core end or a terminal with another terminal; colour comes from the core */
  connect(p, x, y, color) {
    const nx = IN.parseNode(x), ny = IN.parseNode(y);
    if (p.wires.some(w => (w.a === x && w.b === y) || (w.a === y && w.b === x))) return 'Already connected.';
    const n = nx || ny;
    const cb = n && IN.cable(p, n.cid);
    p.wires.push({ id: U.uid('w'), a: x, b: y, color: n ? n.core : color, cable: cb ? CABLES[cb.type].group : undefined, cid: n ? n.cid : undefined, link: !!n });
    return null;
  },
  endsAt(p, loc) { const r = []; for (const c of p.inst.cables) { if (c.a === loc) r.push({ cable: c, end: 'a' }); if (c.b === loc) r.push({ cable: c, end: 'b' }); } return r; },
  /* what a multimeter shows */
  measure(p, devId) {
    const d = P.dev(p, devId), c = CAT[d.cat], w = analyzeWiring(p), r = w.dev[d.id] || {};
    if (c.bus) {
      const v = { ok: '29.2 V DC  ✓ bus OK', reverse: '−29.2 V DC  ✗ polarity reversed', none: '0.0 V  ✗ no bus voltage', partial: '0.0 V  ✗ one bus core is open', short: '0.0 V  ✗ bus short circuit', aux: '30.1 V DC unchoked  ✗ AUX on the bus terminals', destroyed: '230 V AC  ✗✗ DEVICE DESTROYED' }[r.bus] || '0.0 V';
      let t = `Bus (B+/B−): ${v}`;
      if (c.aux) t += `\nAux (A+/A−): ${{ ok: '30.1 V DC ✓', reverse: '−30.1 V DC ✗ reversed', bus: '29 V choked ✗ connected to the bus line', none: '0.0 V ✗', destroyed: '230 V ✗✗' }[r.aux]}`;
      if (c.kind === 'actuator' || c.mains) t += `\nMains (L/N): ${r.mains ? '230 V AC ✓' : '0 V ✗'}`;
      return { text: t, ok: r.bus === 'ok' && (!c.aux || r.aux === 'ok') };
    }
    if (c.psu) return { text: `Mains input: ${r.mains ? '230 V AC ✓' : '0 V ✗'}\nBus output: ${r.mains ? '29.2 V DC' : '0 V'}`, ok: !!r.mains };
    if (c.kind === 'load') {
      const m = w.loadMap[d.id] || {}, s = new BusSim(p, 'real', {}); const ls = s.loadState(d);
      const lines = [];
      if (c.load === 'dali') lines.push(`L–N: ${m.lOk && m.nOk ? '230 V AC ✓ (permanent)' : '0 V ✗'}`, `DALI line: ${m.dali ? '16 V DC ✓' : '0 V ✗ not connected to a gateway'}`);
      else lines.push(`Supply: ${m.feeds && m.feeds.length ? 'switched by ' + P.dev(p, m.feeds[0].act).name + ' ' + m.feeds.map(f => f.kind + f.ch).join('/') : m.direct ? 'permanently on L ✗' : 'not connected ✗'}`, `Neutral: ${m.nOk ? 'OK ✓' : 'missing ✗'}`);
      if (c.terms.includes('PE')) lines.push(`PE continuity: ${m.peOk ? '0.2 Ω ✓' : 'OPEN ✗ – dangerous!'}`);
      return { text: lines.join('\n'), ok: !!(m.nOk || m.lOk) && (!c.terms.includes('PE') || m.peOk) && (m.feeds && m.feeds.length || m.dali) };
    }
    return { text: 'No reading.', ok: false };
  },
};

/* ------------------------ Reference installation ------------------------- */
function instPlan(p) {
  const psus = p.devices.filter(d => CAT[d.cat].psu);
  const psuOf = d => psus.find(s => s.line === d.line) || psus[0];
  const auxPsu = d => psus.find(s => CAT[s.cat].auxOut && s.line === d.line) || psus.find(s => CAT[s.cat].auxOut);
  const cables = [], bridges = [];
  for (const d of IN.fieldDevs(p)) {
    const c = CAT[d.cat];
    if (c.bus) {
      const ps = psuOf(d), A = { red: `${ps.id}:B+`, black: `${ps.id}:B-` }, B = { red: `${d.id}:B+`, black: `${d.id}:B-` };
      if (c.aux) { const ax = auxPsu(d); A.yellow = `${ax.id}:A+`; A.white = `${ax.id}:A-`; B.yellow = `${d.id}:A+`; B.white = `${d.id}:A-`; }
      cables.push({ type: 'bus', dev: d.id, A, B });
    } else if (c.kind === 'load' && d.feed) {
      const a = d.feed.act, ch = d.feed.ch;
      if (c.load === 'blind') cables.push({ type: 'nym5', dev: d.id, A: { black: `${a}:U${ch}`, brown: `${a}:D${ch}`, blue: 'supply:N', gy: 'supply:PE' }, B: { black: `${d.id}:U`, brown: `${d.id}:D`, blue: `${d.id}:N`, gy: `${d.id}:PE` } });
      else if (c.load === 'dali') cables.push({ type: 'nym5', dev: d.id, A: { brown: 'supply:L', blue: 'supply:N', gy: 'supply:PE', grey: `${a}:DA+`, black: `${a}:DA-` }, B: { brown: `${d.id}:L`, blue: `${d.id}:N`, gy: `${d.id}:PE`, grey: `${d.id}:DA+`, black: `${d.id}:DA-` } });
      else if (c.load === 'valve') cables.push({ type: 'nym3', dev: d.id, A: { brown: `${a}:O${ch}`, blue: 'supply:N' }, B: { brown: `${d.id}:L`, blue: `${d.id}:N` } });
      else cables.push({ type: 'nym3', dev: d.id, A: { brown: `${a}:O${ch}`, blue: 'supply:N', gy: 'supply:PE' }, B: { brown: `${d.id}:L`, blue: `${d.id}:N`, gy: `${d.id}:PE` } });
    }
  }
  for (const s of psus) bridges.push(['supply:L', `${s.id}:L`, 'brown'], ['supply:N', `${s.id}:N`, 'blue']);
  for (const d of IN.dinDevs(p)) {
    const c = CAT[d.cat];
    if (c.bus) { const ps = psuOf(d); bridges.push([`${ps.id}:B+`, `${d.id}:B+`, 'red'], [`${ps.id}:B-`, `${d.id}:B-`, 'black']); }
    if (c.kind === 'actuator' || c.mains) bridges.push(['supply:L', `${d.id}:L`, 'brown'], ['supply:N', `${d.id}:N`, 'blue']);
  }
  return { cables, bridges };
}
/* Builds everything that is still missing, correctly (used for prebuilt parts and as reference solution) */
function instBuild(p, parts = { cab: true, rails: true, din: true, bridges: true, field: true, cables: true, ends: true, cabEnds: true }) {
  const cab = IN.cab(p);
  if (parts.cab && !cab.rows) IN.mountCab(p, 'cab1', CAB_SIZES.find(x => x >= cab.need) || 6);
  if (parts.rails) for (let r = 0; r < cab.rows; r++) if (!cab.rails[r]) IN.addRail(p, 'cab1', r);
  if (parts.din) for (const d of IN.dinDevs(p).slice().sort((a, b) => IN.te(b) - IN.te(a))) if (d.inst.st === 'van') { for (let r = 0; r < cab.rows; r++) if (!IN.snap(p, 'cab1', r, d.id)) break; }
  const plan = instPlan(p);
  const has = (a, b) => p.wires.some(w => (w.a === a && w.b === b) || (w.a === b && w.b === a));
  if (parts.bridges) for (const [a, b, c] of plan.bridges) if (!has(a, b)) IN.connect(p, a, b, c);
  if (parts.field) for (const d of IN.fieldDevs(p)) if (d.inst.st !== 'mounted') IN.mount(p, 'spot_' + d.id, d.id);
  for (const pc of plan.cables) {
    let cb = p.inst.cables.find(c => c.b === 'dev:' + pc.dev && c.type === pc.type);
    if (!cb && parts.cables) { const e = IN.pull(p, pc.type, 'cab:cab1', 'dev:' + pc.dev); cb = e ? null : p.inst.cables[p.inst.cables.length - 1]; }
    if (!cb) continue;
    for (const core in pc.A) { const n = IN.coreNode(cb.id, 'a', core); if (parts.cabEnds && !has(n, pc.A[core])) IN.connect(p, n, pc.A[core]); }
    for (const core in pc.B) { const n = IN.coreNode(cb.id, 'b', core); if (parts.ends && !has(n, pc.B[core])) IN.connect(p, n, pc.B[core]); }
  }
}
function instReset(p) {
  p.inst.cables = []; p.wires = [];
  for (const d of p.devices) d.inst = { st: 'van' };
  const c = IN.cab(p); c.rows = 0; c.rails = []; c.mods = [];
}

/* ------------------------------- Objectives ------------------------------ */
function instObjectives(p, S, cfg, r) {
  const O = [], cab = IN.cab(p);
  const dins = IN.dinDevs(p), fields = IN.fieldDevs(p);
  if (cfg.cab) O.push({ t: `Mount a distribution board with at least ${cab.need} row${cab.need > 1 ? 's' : ''} (${cab.need * RAIL_TE} TE${cfg.reserve ? ' incl. 20 % reserve' : ''}) in the utility room`, c: p => IN.cab(p).rows >= cab.need, how: 'Open the van (B), take the right distribution board, look at the marked spot in the utility room and press E.' });
  if (cfg.rails) O.push({ t: `Mount ${cab.need} DIN rail${cab.need > 1 ? 's' : ''} in the distribution board`, c: p => IN.cab(p).rails.filter(Boolean).length >= cab.need, how: 'Look at the board, press F to open it and click "Mount DIN rail" for every row.' });
  if (cfg.din) {
    if (dins.length <= 6) for (const d of dins) O.push({ t: `Snap "${d.name}" (${IN.te(d)} TE) onto a DIN rail`, c: p => P.dev(p, d.id).inst.st === 'rail', how: 'Open the board (F), click the device in the van list, then click a rail with enough free space.' });
    else O.push({ t: `Snap all ${dins.length} devices of the order onto the DIN rails (${dins.reduce((a, d) => a + IN.te(d), 0)} TE)`, c: p => IN.dinDevs(p).every(d => d.inst.st === 'rail'), how: 'Open the board (F) and place the devices. Big devices first!' });
  }
  if (cfg.field) {
    const byRoom = {};
    for (const d of fields) (byRoom[d.space] = byRoom[d.space] || []).push(d);
    for (const rid in byRoom) {
      const R = p.inst.layout.rooms.find(x => x.id === rid), ds = byRoom[rid];
      const cnt = {}; ds.forEach(d => cnt[CAT[d.cat].name] = (cnt[CAT[d.cat].name] || 0) + 1);
      O.push({ t: `${R.name}: mount ${Object.entries(cnt).map(([n, c]) => `${c}× ${n}`).join(', ')}`, c: p => ds.every(d => P.dev(p, d.id).inst.st === 'mounted'), how: 'Take the item from the van (B), look at its marked spot and press E. The marker shows which product belongs there.' });
    }
  }
  const psus = p.devices.filter(d => CAT[d.cat].psu);
  for (const s of psus) O.push({ t: `"${s.name}" is fed with 230 V from the mains feed (L, N)`, c: (p, x) => x.w.dev[s.id] && x.w.dev[s.id].mains, how: 'Inside the board: brown wire from the mains feed L to the PSU L, blue from N to N.' });
  const mainsDevs = p.devices.filter(d => CAT[d.cat].kind === 'actuator' || CAT[d.cat].mains);
  if (mainsDevs.length) O.push({ t: `Actuators / meter have 230 V: ${mainsDevs.map(d => d.name).join(', ')}`, c: (p, x) => mainsDevs.every(d => x.w.dev[d.id] && x.w.dev[d.id].mains), how: 'Inside the board: brown from L and blue from N to every actuator.' });
  const busDin = dins.filter(d => CAT[d.cat].bus);
  if (busDin.length) O.push({ t: 'All KNX devices in the board have bus voltage', c: (p, x) => busDin.every(d => x.w.dev[d.id] && x.w.dev[d.id].bus === 'ok'), how: 'Bus jumpers inside the board: red from PSU B+ to every device B+, black from B− to B−.' });
  const busField = fields.filter(d => CAT[d.cat].bus);
  const fr = {}; busField.forEach(d => (fr[d.space] = fr[d.space] || []).push(d));
  for (const rid in fr) { const R = p.inst.layout.rooms.find(x => x.id === rid), ds = fr[rid]; O.push({ t: `${R.name}: every KNX device has bus voltage via the green bus cable`, c: (p, x) => ds.every(d => x.w.dev[d.id] && x.w.dev[d.id].bus === 'ok'), how: 'Pull a KNX bus cable (key 3) from the board to the device. At both ends: red core to B+, black core to B−.' }); }
  for (const d of fields.filter(d => CAT[d.cat].aux)) O.push({ t: `"${d.name}" has aux voltage on the yellow/white pair`, c: (p, x) => x.w.dev[d.id] && x.w.dev[d.id].aux === 'ok', how: 'Yellow core to A+ and white core to A− at the device; in the board yellow to PSU A+ and white to PSU A−.' });
  for (const ld of fields.filter(d => CAT[d.cat].kind === 'load')) {
    const a = P.dev(p, ld.feed.act), lc = CAT[ld.cat], pe = lc.terms.includes('PE');
    if (lc.load === 'dali') { O.push({ t: `"${ld.name}": NYM-J 5×1.5 – permanent L/N${pe ? '/PE' : ''} + DALI line to "${a.name}"`, c: (p, x) => { const m = x.w.loadMap[ld.id]; return m && m.dali === a.id && m.lOk && m.nOk && m.peOk; }, how: 'Brown → L, blue → N, green-yellow → PE, grey/black → DA+/DA− (board side: mains feed and gateway DA+/DA−).' }); continue; }
    const blind = lc.load === 'blind';
    O.push({ t: blind ? `"${ld.name}": NYM-J 5×1.5 to "${a.name}" channel ${ld.feed.ch} (up/down, N, PE)` : `"${ld.name}": ${pe ? 'NYM-J 3×1.5' : 'cable'} to "${a.name}" output O${ld.feed.ch}${pe ? ', N and PE' : ' and N'}`,
      c: (p, x) => { const m = x.w.loadMap[ld.id]; if (!m || !m.nOk || m.direct || !m.peOk) return false; if (blind) { const u = m.feeds.find(f => f.pin === 'U'), dd = m.feeds.find(f => f.pin === 'D'); return u && dd && m.feeds.length === 2 && u.act === a.id && dd.act === a.id && u.ch === ld.feed.ch && dd.ch === ld.feed.ch && u.kind === 'U' && dd.kind === 'D'; } return m.feeds.length === 1 && m.feeds[0].act === a.id && m.feeds[0].ch === ld.feed.ch; },
      how: blind ? `Pull NYM-J 5×1.5 (key 5). Motor: black → U, brown → D, blue → N, green-yellow → PE. Board: black → U${ld.feed.ch}, brown → D${ld.feed.ch}, blue → N bar, green-yellow → PE bar.` : `Pull NYM-J 3×1.5 (key 4). Lamp: brown → L, blue → N${pe ? ', green-yellow → PE' : ''}. Board: brown → O${ld.feed.ch}, blue → N bar${pe ? ', green-yellow → PE bar' : ''}.` });
  }
  O.push({ t: 'No wiring errors (short circuits, 230 V on the bus, bus cable used for 230 V, PE misuse)', c: (p, x) => p.wires.length > 0 && !x.w.errors.length });
  O.push({ t: 'No warnings: correct core colours, polarity and cable types everywhere', c: (p, x) => p.wires.length > 0 && !x.w.warnings.length && !p.wires.some(w => w.bad) });
  const meas = U.shuffle(r, busField).slice(0, cfg.measure || 1);
  for (const d of meas) O.push({ t: `Measure the bus voltage at "${d.name}" with the multimeter (29 V)`, c: (p, x) => x.seen.has('meas:' + d.id) && x.w.dev[d.id] && x.w.dev[d.id].bus === 'ok', how: 'Select the multimeter (key 2), look at the device and press E.' });
  if (cfg.peTest) { const l = fields.find(d => CAT[d.cat].terms.includes('PE')); if (l) O.push({ t: `Measure PE continuity at "${l.name}"`, c: (p, x) => x.seen.has('meas:' + l.id) && (x.w.loadMap[l.id] || {}).peOk, how: 'Multimeter (key 2) on the lamp.' }); }
  O.push({ t: 'Every function of the order works (devices were programmed by the office)', c: p => S.funcs.every(f => fnWorks(p, 'real', f)), how: 'If something does not work: measure, check the cores at both ends and the board.' });
  const testF = S.funcs.filter(f => f.X && (f.kind === 'switch' || f.kind === 'dim' || f.kind === 'dali')).slice(0, cfg.tests || 1);
  for (const f of testF) O.push({ t: `Handover test: press "${f.btnName}" (${f.X}) and switch on "${f.loadName}"`, c: (p, x) => x.seen.has('on:' + f.load) && fnWorks(p, 'real', f), how: 'Select the hand (key 1), look at the push button and press E to operate it.' });
  O.forEach((o, i) => { o.letter = instLetter(i); o.t = `${o.letter}. ${o.t}`; });
  return O;
}

/* ----------------------------- Level generator --------------------------- */
function instScenario(r, spec) {
  const S = build(r, Object.assign({ gas: true, links: true, ia: true, wired: false, programmed: true }, spec));
  const p = S.p;
  if (spec.noLoads) { for (const ld of S.devs.loads) P.removeDevice(p, ld.id); for (const a of S.devs.acts) P.removeDevice(p, a.id); S.funcs = []; }
  const lay = instLayout(p);
  const te = IN.dinDevs(p).reduce((a, d) => a + IN.te(d), 0);
  const need = Math.max(1, Math.ceil((spec.reserve ? te * 1.2 : te) / RAIL_TE));
  // check that a greedy fill fits (large modules) – otherwise one more row
  let rows = need; const sizes = IN.dinDevs(p).map(IN.te).sort((a, b) => b - a);
  for (; rows < 8; rows++) { const fill = Array(rows).fill(0); if (sizes.every(s => { const i = fill.findIndex(f => f + s <= RAIL_TE); if (i < 0) return false; fill[i] += s; return true; })) break; }
  p.inst = { layout: lay, spots: instSpots(p, lay), cabs: [{ id: 'cab1', room: lay.rooms[0].id, need: rows, rows: 0, rails: [], mods: [] }], cables: [], seq: 0 };
  for (const d of p.devices) d.inst = { st: 'van' };
  p.wires = [];
  return S;
}
function instFaults(p, r, n) {
  const hints = [];
  const pick = a => a.length ? U.pick(r, a) : null;
  const links = () => p.wires.filter(w => w.link);
  for (let i = 0; i < n; i++) {
    const t = U.pick(r, ['swap', 'cut', 'pe', 'loose', 'wrongcable', 'output', 'gyN', 'missing', 'swap', 'loose']);
    if (t === 'swap') { const cb = pick(p.inst.cables.filter(c => c.type === 'bus')); if (!cb) continue; const a = p.wires.find(w => w.link && w.a === IN.coreNode(cb.id, 'b', 'red')), b = p.wires.find(w => w.link && w.a === IN.coreNode(cb.id, 'b', 'black')); if (a && b) { [a.b, b.b] = [b.b, a.b]; hints.push('At one push button / sensor the red and black cores are swapped.'); } }
    else if (t === 'cut') { const cb = pick(p.inst.cables); if (!cb) continue; const core = cb.type === 'bus' ? U.pick(r, ['red', 'black']) : 'blue'; p.wires = p.wires.filter(w => !(w.internal && w.cid === cb.id && w.color === core)); cb.damaged = core; hints.push('A cable was damaged by a nail – one core is interrupted. Measure and replace the cable.'); }
    else if (t === 'pe') { const w = pick(links().filter(w => w.color === 'gy' && IN.parseNode(w.a).end === 'b')); if (!w) continue; p.wires = p.wires.filter(x => x !== w); hints.push('A lamp has no PE connection.'); }
    else if (t === 'loose') { const w = pick(links().filter(w => IN.parseNode(w.a).end === 'a' && w.color !== 'gy')); if (!w) continue; p.wires = p.wires.filter(x => x !== w); hints.push('One core in the distribution board is not landed (loose).'); }
    else if (t === 'wrongcable') {
      const cb = pick(p.inst.cables.filter(c => c.type === 'nym3')); if (!cb) continue;
      const lk = p.wires.filter(w => w.link && w.cid === cb.id).map(w => [IN.parseNode(w.a), w.b]);
      IN.removeCable(p, cb.id); IN.pull(p, 'bus', cb.a, cb.b); const nc = p.inst.cables[p.inst.cables.length - 1];
      const map = { brown: 'red', blue: 'black', gy: 'yellow' };
      for (const [n, term] of lk) IN.connect(p, IN.coreNode(nc.id, n.end, map[n.core]), term);
      hints.push('Somebody used a KNX bus cable for a 230 V lamp. Replace it with NYM-J 3×1.5.');
    }
    else if (t === 'output') { const w = pick(links().filter(w => IN.parseNode(w.a).end === 'a' && /:O\d+$/.test(w.b))); if (!w) continue; const [id, term] = w.b.split(':'); w.b = `${id}:O${(+term.slice(1) % CAT[P.dev(p, id).cat].ch) + 1}`; hints.push('A lamp cable is landed on the wrong actuator output.'); }
    else if (t === 'gyN') { const b = links().find(w => w.color === 'blue' && IN.parseNode(w.a).end === 'b' && /:N$/.test(w.b)); if (!b) continue; const g = links().find(w => w.color === 'gy' && w.cid === b.cid && IN.parseNode(w.a).end === 'b'); if (!g) continue; [b.b, g.b] = [g.b, b.b]; hints.push('At one lamp the blue and green-yellow cores are mixed up.'); }
    else if (t === 'missing') { const d = pick(IN.fieldDevs(p).filter(d => d.inst.st === 'mounted')); if (!d) continue; IN.unmount(p, d.id); hints.push(`"${d.name}" was removed by the customer – mount it again and reconnect it.`); }
  }
  return hints;
}
function getInstLevel(n) {
  const c = Math.floor((n - 1) / 100), k = (n - 1) % 100, ch = INST_CHAPTERS[c], d = k / 99, ms = k % 10 === 9;
  const typeOf = () => c === 0 ? (k < 20 ? 'Bus wiring' : 'Field installation') : c === 1 ? 'Cabinet building' : c === 2 ? 'Rough-in & final fix' : c === 3 ? (k % 3 === 2 ? 'Extension' : 'Service call') : (ms ? 'Large project A–Z' : 'Project A–Z');
  const lv = { n, inst: true, chapter: ch, k, milestone: ms, typeName: typeOf(), base: 'inst', guided: k < 3 };
  lv.title = `I${ch.n}-${String(k + 1).padStart(2, '0')}  ${lv.typeName}${ms ? ' ★' : ''}`;
  lv.make = () => withLevelIds('I' + n, () => instMake());
  const instMake = () => {
    const r = U.rng(n * 7349 + 991);
    const mix = (a) => funcMix(r, a[0], a[1]);
    let spec, cfg, pre;
    if (c === 0) {
      const nf = Math.min(6, 1 + Math.floor(d * 4) + (ms ? 1 : 0));
      spec = { rooms: Math.min(3, 1 + Math.floor(nf / 2)), funcs: mix([nf, k < 60 ? ['switch'] : ['switch', 'dim', 'blind', 'heat']]), noLoads: k < 20 };
      cfg = { field: true, measure: 1 + (k >= 50 ? 1 : 0), tests: k < 20 ? 0 : 1 };
      pre = { cab: true, rails: true, din: true, bridges: true, field: false, cables: false, ends: false, cabEnds: false };
    } else if (c === 1) {
      const nf = Math.min(9, 2 + Math.floor(d * 6) + (ms ? 1 : 0));
      spec = { rooms: Math.min(4, 1 + Math.floor(nf / 2)), funcs: mix([nf, k < 30 ? ['switch', 'dim'] : ['switch', 'dim', 'blind', 'heat', 'presence', 'dali']]), reserve: k >= 70 };
      cfg = { cab: k >= 40, rails: k >= 15, din: true, reserve: k >= 70, measure: 1, tests: 1 };
      pre = { cab: true, rails: true, din: false, bridges: false, field: true, cables: true, ends: true, cabEnds: false, after: k >= 40 ? 'nocab' : k >= 15 ? 'norails' : null };
    } else if (c === 2) {
      const nf = Math.min(10, 3 + Math.floor(d * 6) + (ms ? 2 : 0));
      spec = { rooms: Math.min(5, 2 + Math.floor(nf / 3)), funcs: mix([nf, k < 30 ? ['switch', 'dim', 'blind'] : k < 60 ? ['switch', 'dim', 'blind', 'heat', 'dali', 'presence'] : ['switch', 'dim', 'blind', 'heat', 'dali', 'presence', 'wind', 'vent']]) };
      cfg = { din: true, field: true, measure: 2, peTest: k >= 30, tests: 1 + (k >= 50 ? 1 : 0) };
      pre = { cab: true, rails: true, din: false, bridges: false, field: false, cables: false, ends: false, cabEnds: false };
    } else if (c === 3) {
      const nf = Math.min(9, 3 + Math.floor(d * 5) + (ms ? 1 : 0));
      spec = { rooms: Math.min(5, 2 + Math.floor(nf / 3)), funcs: mix([nf, ['switch', 'dim', 'blind', 'heat', 'dali', 'presence', 'wind', 'vent']]) };
      cfg = { measure: 2, peTest: true, tests: 1 };
      pre = 'all';
    } else {
      const nf = Math.min(14, 4 + Math.floor(d * 8) + (ms ? 3 : 0));
      spec = { rooms: Math.min(6, 2 + Math.floor(nf / 3)), funcs: mix([nf, ['switch', 'switch', 'dim', 'blind', 'heat', 'dali', 'presence', 'wind', 'vent']]), reserve: k >= 30, lines: ms && k >= 49 ? 2 : 1 };
      cfg = { cab: true, rails: true, din: true, field: true, reserve: k >= 30, measure: 2, peTest: true, tests: 2 };
      pre = null;
    }
    /* more products of the catalogue in the orders: room devices and cabinet devices without a function yet */
    if (c >= 2) {
      const ROOMX = ['tp', 'tp4', 'btn8', 'md', 'md3', 'bi2', 'bi4f', 'usb'], DINX = ['em', 'em3', 'em1s', 'emi', 'emg', 'lm', 'lm2', 'srv', 'clk', 'scn', 'bi4', 'bi8', 'lr', 'ipi'];
      const pickX = (a, i) => a[(n * 5 + i) % a.length];   // 5 has no common factor with the list lengths: every product comes up
      spec.extras = c === 2 ? (k >= 30 ? { room: [pickX(ROOMX, 0)], din: [] } : null) : { room: [pickX(ROOMX, 1)], din: [pickX(DINX, c)] };
    }
    const S = instScenario(r, spec), p = S.p;
    let faults = null, brief;
    if (pre === 'all') {
      instBuild(p);
      if (k % 3 === 2) { // extension: one or two rooms are new
        const rooms = U.shuffle(r, S.rooms).slice(0, k >= 50 ? 2 : 1);
        for (const R of rooms) for (const dv of IN.fieldDevs(p).filter(x => x.space === R.id)) IN.unmount(p, dv.id);
        cfg.field = true;
        brief = `Extension for ${S.client}: the rooms ${rooms.map(x => `"${x.name}"`).join(' and ')} are new. Mount the devices, pull the cables and connect them to the existing distribution board.`;
      } else {
        faults = instFaults(p, r, 1 + Math.floor(d * 3) + (ms ? 1 : 0));
        if (faults.some(h => h.includes('removed'))) cfg.field = true;
        brief = `Service call from ${S.client}: "${U.pick(r, ['Some lights do not work since the renovation.', 'The installer left and half of the house is dead.', 'The RCD trips sometimes and a push button is dark.', 'Something smells burnt in the cabinet!'])}" Measure, find ${faults.length > 1 ? 'the ' + faults.length + ' faults' : 'the fault'} and repair them.`;
      }
    } else if (pre) {
      instBuild(p, pre);
      if (pre.after === 'nocab') IN.unmountCab(p, 'cab1');
      if (pre.after === 'norails') for (let i = 0; i < IN.cab(p).rows; i++) IN.removeRail(p, 'cab1', i);
    }
    const O = instObjectives(p, S, cfg, r);
    const cnt = {}; for (const dv of p.devices) cnt[dv.cat] = (cnt[dv.cat] || 0) + 1;
    if (!brief) brief = `Customer order for ${S.client}: ${S.rooms.length} room${S.rooms.length > 1 ? 's' : ''} + utility room, ${p.devices.length} components (${IN.dinDevs(p).length} in the distribution board, ${IN.fieldDevs(p).length} in the rooms). ${c === 1 ? 'The field side is done – build the cabinet.' : c === 0 ? 'The cabinet is ready – do the field installation.' : 'Work through the task list from A to Z.'}`;
    return { p, S, O, brief, faults, inst: true };
  };
  return lv;
}

/* ------------------- free practice: 3D installation of any project ------------------- */
function instRows(p) {
  const sizes = IN.dinDevs(p).map(IN.te).sort((a, b) => b - a);
  for (let rows = Math.max(1, Math.ceil(sizes.reduce((a, b) => a + b, 0) / RAIL_TE)); rows < 12; rows++) {
    const fill = Array(rows).fill(0);
    if (sizes.every(x => { const i = fill.findIndex(f => f + x <= RAIL_TE); if (i < 0) return false; fill[i] += x; return true; })) return rows;
  }
  return 12;
}
/* (re)builds the site from the current project – keeps everything already installed */
function instSync(p) {
  const prev = p.inst || {};
  const lay = instLayout(p, { free: true });
  const spots = instSpots(p, lay, { free: true });
  const cab = (prev.cabs && prev.cabs[0]) || { id: 'cab1', rows: 0, rails: [], mods: [] };
  cab.room = lay.rooms[0].id; cab.need = instRows(p);
  if (cab.mods) cab.mods = cab.mods.map(r => r.filter(id => { const d = P.dev(p, id); return d && CAT[d.cat].din; }));
  p.inst = { free: true, layout: lay, spots, cabs: [cab], cables: prev.cables || [], seq: prev.seq || 0, started: prev.started || false };
  for (const d of p.devices) {
    if (!d.inst) d.inst = { st: 'van' };
    const din = !!CAT[d.cat].din;
    if (d.inst.st === 'mounted' && (din || !IN.spotOfDev(p, d))) d.inst = { st: 'van' };
    if (d.inst.st === 'rail' && (!din || !cab.mods[d.inst.row] || !cab.mods[d.inst.row].includes(d.id))) d.inst = { st: 'van' };
  }
  const ok = loc => { const [t, id] = loc.split(':'); return t === 'cab' || !!P.dev(p, id); };
  const gone = p.inst.cables.filter(c => !ok(c.a) || !ok(c.b)).map(c => c.id);
  for (const id of gone) IN.removeCable(p, id);
  return p.inst;
}
/* first visit: 'keep' = the existing wiring counts as installed, 'fresh' = empty site */
function instStart(p, mode) {
  instSync(p);
  if (mode === 'fresh') { p.wires = []; p.inst.cables = []; for (const d of p.devices) d.inst = { st: 'van' }; const c = IN.cab(p); c.rows = 0; c.rails = []; c.mods = []; }
  else {
    const c = IN.cab(p);
    if (!c.rows) IN.mountCab(p, 'cab1', CAB_SIZES.find(x => x >= c.need) || c.need);
    for (let r = 0; r < c.rows; r++) if (!c.rails[r]) IN.addRail(p, 'cab1', r);
    const keepWires = p.wires; p.wires = [];
    for (const d of IN.dinDevs(p).slice().sort((a, b) => IN.te(b) - IN.te(a))) if (d.inst.st === 'van') { for (let r = 0; r < c.rows; r++) if (!IN.snap(p, 'cab1', r, d.id)) break; }
    for (const d of IN.fieldDevs(p)) if (d.inst.st !== 'mounted') IN.mount(p, 'spot_' + d.id, d.id);
    p.wires = keepWires;
  }
  p.inst.started = true;
}
